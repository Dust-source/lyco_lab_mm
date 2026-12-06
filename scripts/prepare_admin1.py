"""Prepare locally rendered first-level administrative boundaries."""
import json
from pathlib import Path

from shapely.geometry import mapping, shape

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "environment_raw" / "boundaries" / "ne_10m_admin_1_states_provinces.geojson"
TARGET = ROOT / "lanternfly-site" / "data" / "admin1.js"


def round_coordinates(value):
    if isinstance(value, (tuple, list)):
        return [round_coordinates(item) for item in value]
    return round(value, 4)


def main():
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    features = []
    for feature in source["features"]:
        if not feature.get("geometry"):
            continue
        props = feature["properties"]
        geom = mapping(shape(feature["geometry"]).simplify(0.02, preserve_topology=True))
        geom["coordinates"] = round_coordinates(geom["coordinates"])
        features.append({
            "type": "Feature",
            "geometry": geom,
            "properties": {
                "name": props.get("name_zh") or props.get("name") or "",
                "original": props.get("name") or "",
                "region": props.get("admin") or "",
                "code": props.get("iso_3166_2") or "",
                "type": props.get("type_en") or "",
                "lat": props.get("latitude"),
                "lon": props.get("longitude"),
                "rank": props.get("labelrank"),
            },
        })
    output = {"type": "FeatureCollection", "features": features}
    TARGET.write_text(
        "window.lycoAdmin1=" + json.dumps(output, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + ";\n",
        encoding="utf-8",
    )
    print(f"Generated {len(features)} administrative features at {TARGET}")


if __name__ == "__main__":
    main()
