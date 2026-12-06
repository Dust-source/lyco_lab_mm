"""Generate a small, locally served Natural Earth basemap."""
import json
from pathlib import Path

from shapely.geometry import mapping, shape

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "environment_raw" / "boundaries" / "ne_10m_admin_0_countries.geojson"
TARGET = ROOT / "lanternfly-site" / "data" / "basemap.js"
LABELS = {
    "China": "中国",
    "Taiwan": "台湾地区",
    "South Korea": "韩国",
    "North Korea": "朝鲜",
}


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
                "name": LABELS.get(props.get("NAME"), props.get("NAME_ZH") or props.get("NAME")),
                "labelX": props.get("LABEL_X"),
                "labelY": props.get("LABEL_Y"),
                "rank": props.get("LABELRANK"),
            },
        })
    output = {"type": "FeatureCollection", "features": features}
    TARGET.write_text(
        "window.lycoBasemap=" + json.dumps(output, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + ";\n",
        encoding="utf-8",
    )
    print(f"Generated {len(features)} basemap features at {TARGET}")


if __name__ == "__main__":
    main()
