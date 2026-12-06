"""Match county polygons to Chinese GeoNames names without guessing ambiguous matches.

Usage: python scripts/localize_china_counties.py <directory-containing-CN.zip-TW.zip-and-alternateNamesV2.zip>
"""
import collections
import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

from pypinyin import lazy_pinyin
from opencc import OpenCC
from shapely.geometry import Point, shape
from shapely.strtree import STRtree


ROOT = Path(__file__).resolve().parents[1]
HAN = re.compile(r"[\u3400-\u9fff]")
HAN_ONLY = re.compile(r"^[\u3400-\u9fff]+$")
SUFFIXES = ("区", "區", "县", "縣", "市", "旗", "乡", "鄉", "镇", "鎮", "自治县", "自治縣")
SIMPLIFY = OpenCC("t2s")


def normalize(text):
    text = unicodedata.normalize("NFKD", text.lower())
    text = "".join(c for c in text if not unicodedata.combining(c))
    for word in ("autonomous county", "autonomous banner", "county-level city", "district",
                 "county", "township", "municipality", "city", "banner", "xian", "qu", "shi", "town"):
        text = re.sub(r"\b" + re.escape(word) + r"\b", "", text)
    return re.sub(r"[^a-z0-9]", "", text)


def romanized_base(name):
    for suffix in sorted(SUFFIXES, key=len, reverse=True):
        if name.endswith(suffix):
            name = name[:-len(suffix)]
            break
    return normalize("".join(lazy_pinyin(name)))


def read_records(directory):
    groups = {}
    by_id = {}
    for country, levels in (("CN", {"ADM3"}), ("TW", {"ADM2", "ADM3"})):
        with zipfile.ZipFile(directory / f"{country}.zip").open(f"{country}.txt") as source:
            for line in source:
                row = line.decode("utf-8").rstrip("\n").split("\t")
                if row[7] not in levels:
                    continue
                names = [row[1], row[2], *row[3].split(",")]
                record = {
                    "id": row[0],
                    "point": Point(float(row[5]), float(row[4])),
                    "english": {normalize(name) for name in names if not HAN.search(name)},
                    "fallback": {name for name in names if HAN_ONLY.fullmatch(name)},
                    "chinese": [],
                }
                for name in record["fallback"]:
                    record["english"].add(romanized_base(name))
                groups.setdefault((country, row[7]), []).append(record)
                by_id[record["id"]] = record

    with zipfile.ZipFile(directory / "alternateNamesV2.zip").open("alternateNamesV2.txt") as source:
        for line in source:
            row = line.decode("utf-8").rstrip("\n").split("\t")
            if len(row) < 8 or row[1] not in by_id or not row[2].startswith("zh"):
                continue
            if row[7] == "1" or not HAN_ONLY.fullmatch(row[3]):
                continue
            by_id[row[1]]["chinese"].append((row[3], row[2], row[4] == "1"))
    return groups


def choose_name(record, original, country):
    names = record["chinese"] + [(name, "", False) for name in record["fallback"]]
    if not names:
        return None
    original_key = normalize(original)

    def rank(entry):
        name, language, preferred = entry
        roman = romanized_base(name)
        name_matches = bool(roman and roman == original_key)
        full = name.endswith(SUFFIXES)
        lower = original.lower()
        type_matches = (
            ("district" in lower and name.endswith(("区", "區"))) or
            ("county" in lower and name.endswith(("县", "縣"))) or
            ("city" in lower and name.endswith("市")) or
            ("banner" in lower and name.endswith("旗")) or
            ("township" in lower and name.endswith(("乡", "鄉", "镇", "鎮")))
        )
        native_language = language == ("zh-CN" if country == "CN" else "zh-TW")
        return (type_matches, full, name_matches, preferred, native_language, language == "zh")

    scores = {name: max(rank(entry) for entry in names if entry[0] == name) for name, _, _ in names}
    best = max(scores.values())
    winners = [name for name, score in scores.items() if score == best]
    return winners[0] if len(winners) == 1 else None


def name_base(name):
    name = SIMPLIFY.convert(name)
    for suffix in sorted(SUFFIXES, key=len, reverse=True):
        suffix = SIMPLIFY.convert(suffix)
        if name.endswith(suffix):
            return name[:-len(suffix)]
    return name


def has_original_type(name, original):
    name = SIMPLIFY.convert(name)
    lower = original.lower()
    return (("district" in lower and name.endswith("区"))
            or ("county" in lower and name.endswith("县"))
            or ("city" in lower and name.endswith("市"))
            or ("banner" in lower and name.endswith("旗")))


def verify_osm(directory, features, mapping, groups, indexes):
    osm_indexes = {}
    for country, filename, levels in (
        ("CN", "china-osm-names.json", {"6", "7"}),
        ("TW_ADM1", "taiwan-osm-names.json", {"4", "5", "6"}),
        ("TW_ADM2", "taiwan-osm-names.json", {"7", "8"}),
    ):
        records = json.loads((directory / filename).read_text(encoding="utf-8"))
        index = collections.defaultdict(list)
        for record in records:
            if record["level"] not in levels:
                continue
            keys = {romanized_base(record["name"])}
            keys.update(normalize(alias) for alias in record["aliases"])
            for key in keys - {""}:
                index[key].append(record)
        osm_indexes[country] = index

    counts = collections.Counter()
    for feature in features:
        props = feature["properties"]
        original = props.get("originalName", props["name"])
        if HAN.search(original):
            continue
        source = props["source"]
        if source.startswith("geoBoundaries CHN ADM3"):
            index_key, group_key = "CN", ("CN", "ADM3")
        elif source.startswith("geoBoundaries TWN ADM1"):
            index_key, group_key = "TW_ADM1", ("TW", "ADM2")
        elif source.startswith("geoBoundaries TWN ADM2"):
            index_key, group_key = "TW_ADM2", ("TW", "ADM3")
        else:
            continue
        candidates = osm_indexes[index_key].get(normalize(original), [])
        names = {record["name"] for record in candidates}
        entry = mapping.get(props["id"])
        if not names:
            counts["no OSM name"] += 1
            continue
        if len(names) > 1:
            if entry:
                equivalent = [n for n in names if SIMPLIFY.convert(n) == SIMPLIFY.convert(entry["name"])]
                if equivalent:
                    counts["corroborated"] += 1
                    continue
            mapping.pop(props["id"], None)
            counts["ambiguous OSM"] += 1
            continue
        name = next(iter(names))
        if not entry:
            geometry = shape(feature["geometry"])
            records = groups[group_key]
            inside = [records[i] for i in indexes[group_key].query(geometry, predicate="covers")]
            if inside and not any(
                SIMPLIFY.convert(name) == SIMPLIFY.convert(candidate)
                for record in inside for candidate in record["fallback"]
            ):
                counts["spatial conflict"] += 1
                continue
        if entry and name_base(name) == name_base(entry["name"]) and has_original_type(entry["name"], original):
            counts["historic name retained"] += 1
            continue
        mapping[props["id"]] = {
            "original": original,
            "name": name,
            "source": "OpenStreetMap",
            "osmIds": sorted(r["id"] for r in candidates if r["name"] == name),
        }
        counts["OSM name used"] += 1
    print("OSM cross-check:", dict(counts))


def build_mapping(directory):
    text = (ROOT / "data" / "china-counties.js").read_text(encoding="utf-8")
    features = json.loads(text.split("=", 1)[1].removesuffix(";\n"))["features"]
    groups = read_records(directory)
    indexes = {key: STRtree([r["point"] for r in records]) for key, records in groups.items()}
    result = {}
    stats = collections.Counter()
    examples = collections.defaultdict(list)
    for feature in features:
        props = feature["properties"]
        original = props.get("originalName", props["name"])
        if HAN.search(original):
            # Some source names combine Chinese and Portuguese.
            chinese = HAN.search(original)
            chinese = re.match(r"[\u3400-\u9fff]+", original[chinese.start():]).group()
            result[props["id"]] = {"original": original, "name": chinese, "source": "原始边界数据"}
            stats["original Chinese"] += 1
            continue
        source = props["source"]
        if source.startswith("geoBoundaries CHN ADM3"):
            key = ("CN", "ADM3")
        elif source.startswith("geoBoundaries TWN ADM1"):
            key = ("TW", "ADM2")
        elif source.startswith("geoBoundaries TWN ADM2"):
            key = ("TW", "ADM3")
        else:
            stats["unmatched"] += 1
            continue
        records = groups[key]
        geometry = shape(feature["geometry"])
        target = normalize(original)
        all_inside = [records[i] for i in indexes[key].query(geometry, predicate="covers")]
        possible = [records[i] for i in indexes[key].query(geometry.buffer(0.2), predicate="covers")
                    if target and target in records[i]["english"]]
        if not possible:
            stats["unmatched"] += 1
            if len(examples["unmatched"]) < 20:
                examples["unmatched"].append(original)
            continue
        inside = [record for record in possible if geometry.covers(record["point"])]
        if inside:
            possible = inside
        elif all_inside:
            stats["unmatched"] += 1
            continue
        else:
            distance = min(geometry.distance(record["point"]) for record in possible)
            possible = [record for record in possible if geometry.distance(record["point"]) <= distance + 0.001]
        choices = {choose_name(record, original, key[0]) for record in possible}
        choices.discard(None)
        if len(choices) != 1:
            stats["ambiguous"] += 1
            if len(examples["ambiguous"]) < 20:
                examples["ambiguous"].append((original, [(r["id"], r["chinese"]) for r in possible]))
            continue
        name = choices.pop()
        ids = sorted(record["id"] for record in possible if choose_name(record, original, key[0]) == name)
        result[props["id"]] = {"original": original, "name": name, "source": "GeoNames", "geonameIds": ids}
        stats["matched GeoNames"] += 1
    verify_osm(directory, features, result, groups, indexes)
    output = ROOT / "data" / "china-county-names.json"
    output.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(dict(stats))
    for kind, values in examples.items():
        print(kind, values)
    print(f"Wrote {len(result)} mappings to {output}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    build_mapping(Path(sys.argv[1]))
