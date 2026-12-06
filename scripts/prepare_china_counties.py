"""Build the offline county/district layer from geoBoundaries OSM-derived data."""
import json
import tempfile
import urllib.request
from pathlib import Path

import osmium
from shapely.geometry import mapping, shape


ROOT = Path(__file__).resolve().parents[1]
SOURCES = (
    ("大陆及港澳", "CHN", "ADM3"),
    ("台湾", "TWN", "ADM1"),
    ("台湾", "TWN", "ADM2"),
)
HEADERS = {"User-Agent": "LycoLab-boundary-preparation/1.0"}
OSM_IDS = {
    "hong-kong": {2558879, 2558880, 2558881, 2558883, 2670978, 2800200, 2800201, 2800276, 2800277, 7351646, 8189562, 8191142, 8368100, 8477820, 8480494, 8480823, 9159733, 9159737},
    "macau": {5758866, 5758867, 9506156, 9506168, 12107627, 12107628, 12107629},
}
REPLACED_NAMES = {
    "Kwai Tsing District", "Central and Western District", "Eastern District",
    "Wan Chai District", "Wong Tai Sin District", "Yau Tsim Mong District",
    "Southern District", "Sham Shui Po District", "Kwun Tong District",
    "Kowloon City District", "Macau", "聖方濟各堂區 São Francisco Xavier",
    "路氹填海區 Zona de Aterro entre Taipa e Coloane",
}


def download_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=180) as response:
        return json.load(response)


def round_coordinates(value):
    if isinstance(value, (tuple, list)):
        return [round_coordinates(item) for item in value]
    return round(value, 5)


def append_feature(features, geometry, name, region, identifier, source):
    geometry = shape(geometry)
    if geometry.is_empty:
        return
    geometry = geometry.simplify(0.001, preserve_topology=True)
    point = geometry.representative_point()
    geom = mapping(geometry)
    features.append({
        "type": "Feature",
        "properties": {
            "name": name or "未命名",
            "region": region,
            "id": identifier,
            "source": source,
            "lat": round(point.y, 5),
            "lon": round(point.x, 5),
            "bounds": [round(x, 5) for x in geometry.bounds],
        },
        "geometry": {"type": geom["type"], "coordinates": round_coordinates(geom["coordinates"])},
    })


def append_osm(features, region, ids):
    class AreaReader(osmium.SimpleHandler):
        def __init__(self):
            super().__init__()
            self.factory = osmium.geom.GeoJSONFactory()
            self.seen = set()

        def area(self, area):
            if area.from_way() or area.orig_id() not in ids:
                return
            tags = dict(area.tags)
            append_feature(features, json.loads(self.factory.create_multipolygon(area)),
                           tags.get("name:zh") or tags.get("name"), "香港" if region == "hong-kong" else "澳门",
                           f"OSM relation {area.orig_id()}", "OpenStreetMap / Geofabrik 2026")
            self.seen.add(area.orig_id())

    url = f"https://download.geofabrik.de/asia/china/{region}-latest.osm.pbf"
    with tempfile.TemporaryDirectory() as directory:
        pbf = Path(directory) / f"{region}.osm.pbf"
        with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=180) as response:
            pbf.write_bytes(response.read())
        reader = AreaReader()
        reader.apply_file(str(pbf), locations=True)
        if reader.seen != ids:
            raise RuntimeError(f"{region}: missing OSM relations {ids - reader.seen}")
    print(f"{region}: {len(reader.seen)} OSM features")


def apply_chinese_names(features):
    names_file = ROOT / "data" / "china-county-names.json"
    if not names_file.exists():
        raise FileNotFoundError(f"Chinese name mappings are missing: {names_file}")
    names = json.loads(names_file.read_text(encoding="utf-8"))
    reviewed_file = ROOT / "data" / "china-county-reviewed.json"
    reviewed = json.loads(reviewed_file.read_text(encoding="utf-8"))
    seen_reviewed = set()
    missing = 0
    for feature in features:
        props = feature["properties"]
        original = props.get("originalName", props["name"])
        reviewed_entry = reviewed.get(props["id"])
        if reviewed_entry:
            if reviewed_entry["original"] != original:
                raise ValueError(f"Reviewed name no longer matches original: {props['id']}")
            seen_reviewed.add(props["id"])
        entry = reviewed_entry or names.get(props["id"])
        if entry and entry["original"] == original:
            props["name"] = entry["name"]
            props["nameSource"] = entry["source"]
            if entry["name"] == "中文名待确认":
                missing += 1
            if entry.get("note"):
                props["nameNote"] = entry["note"]
            else:
                props.pop("nameNote", None)
        else:
            props["name"] = "中文名待确认"
            props["nameSource"] = "未确认"
            props.pop("nameNote", None)
            missing += 1
        props["originalName"] = original
    absent = reviewed.keys() - seen_reviewed
    if absent:
        print(f"Warning: {len(absent)} reviewed boundary IDs are absent: {', '.join(sorted(absent))}")
    print(f"Chinese name unavailable for {missing} features")


def write_features(features):
    output = {"type": "FeatureCollection", "features": features}
    path = ROOT / "data" / "china-counties.js"
    path.write_text("window.lycoChinaCounties=" + json.dumps(output, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Wrote {len(features)} features to {path} ({path.stat().st_size} bytes)")


def main():
    features = []
    for region, code, level in SOURCES:
        meta = download_json(f"https://www.geoboundaries.org/api/current/gbOpen/{code}/{level}/")
        source = download_json(meta["simplifiedGeometryGeoJSON"])
        for item in source["features"]:
            if not item.get("geometry"):
                continue
            name = item["properties"].get("shapeName")
            if code == "CHN" and name in REPLACED_NAMES:
                continue
            append_feature(features, item["geometry"], name, region,
                           item["properties"].get("shapeID", ""), f"geoBoundaries {code} {level} 2017")
        print(f"{code}: {len(source['features'])} source features, {meta['boundaryID']}")
    for region, ids in OSM_IDS.items():
        append_osm(features, region, ids)
    apply_chinese_names(features)
    write_features(features)


if __name__ == "__main__":
    main()
