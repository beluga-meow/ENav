#!/usr/bin/env python3
"""Check that all stop coordinates in a GTFS dir are within the Philippines bbox."""
import csv, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from src.validate.geo import in_philippines

if __name__ == "__main__":
    d = Path(sys.argv[1])
    bad = 0
    with open(d / "stops.txt", newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            try:
                lat, lon = float(row["stop_lat"]), float(row["stop_lon"])
            except (ValueError, KeyError):
                print("BAD (non-numeric):", row.get("stop_id")); bad += 1; continue
            if not in_philippines(lat, lon):
                print("OUTSIDE PH:", row.get("stop_id"), lat, lon); bad += 1
    print(f"Done. {bad} problems.")
    sys.exit(1 if bad else 0)