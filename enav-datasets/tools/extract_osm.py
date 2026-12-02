#!/usr/bin/env python3
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from src.extract.osm import extract


def main():
    ap = argparse.ArgumentParser(description="Extract PH transit stops/routes from an OSM PBF into ENav schema")
    ap.add_argument("pbf", help="Path to Philippines .osm.pbf")
    ap.add_argument("--out", default="data/normalized/osm_ph.db", help="Output SQLite DB path")
    ap.add_argument("--source-id", default="osm-ph-geofabrik")
    args = ap.parse_args()
    counts = extract(args.pbf, args.out, source_id=args.source_id)
    print(json.dumps(counts, indent=2))


if __name__ == "__main__":
    main()