"""Extract administrative relation names and their optional label points from an OSM PBF."""
import json
import re
import sys
from pathlib import Path

import osmium


HAN = re.compile(r"[\u3400-\u9fff]+")


class Relations(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.records = []
        self.node_ids = set()

    def relation(self, relation):
        tags = dict(relation.tags)
        if tags.get("boundary") != "administrative" or tags.get("admin_level") not in {"4", "5", "6", "7", "8"}:
            return
        raw_name = tags.get("name:zh") or tags.get("name:zh-Hans") or tags.get("name", "")
        match = HAN.search(raw_name)
        if not match:
            return
        label = next((member.ref for member in relation.members
                      if member.type == "n" and member.role == "label"), None)
        if label is None:
            label = next((member.ref for member in relation.members
                          if member.type == "n" and member.role == "admin_centre"), None)
        if label is not None:
            self.node_ids.add(label)
        self.records.append({
            "id": relation.id,
            "level": tags["admin_level"],
            "name": match.group(),
            "aliases": [tags[k] for k in ("name", "name:en", "official_name:en", "alt_name:en") if tags.get(k)],
            "node": label,
        })


class Nodes(osmium.SimpleHandler):
    def __init__(self, wanted):
        super().__init__()
        self.wanted = wanted
        self.points = {}

    def node(self, node):
        if node.id in self.wanted and node.location.valid():
            self.points[node.id] = [node.location.lon, node.location.lat]


def main(path, output):
    relations = Relations()
    relations.apply_file(path)
    nodes = Nodes(relations.node_ids)
    nodes.apply_file(path)
    for record in relations.records:
        record["point"] = nodes.points.get(record.pop("node"))
    Path(output).write_text(json.dumps(relations.records, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(relations.records)} relations; {len(nodes.points)} label points")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python extract_osm_admin_names.py input.osm.pbf output.json")
    main(sys.argv[1], sys.argv[2])
