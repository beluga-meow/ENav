"""Parse a GTFS directory into Python dicts (no DB writes)."""
from __future__ import annotations

import csv
from pathlib import Path
from typing import Dict, List


def _read(gtfs_dir: Path, name: str) -> List[Dict[str, str]]:
    p = gtfs_dir / name
    if not p.exists():
        return []
    with open(p, newline="", encoding="utf-8-sig") as f:
        return [dict(row) for row in csv.DictReader(f)]


def parse_gtfs(gtfs_dir: Path) -> dict:
    return {
        "agency": _read(gtfs_dir, "agency.txt"),
        "routes": _read(gtfs_dir, "routes.txt"),
        "trips": _read(gtfs_dir, "trips.txt"),
        "stops": _read(gtfs_dir, "stops.txt"),
        "stop_times": _read(gtfs_dir, "stop_times.txt"),
        "calendar": _read(gtfs_dir, "calendar.txt"),
        "calendar_dates": _read(gtfs_dir, "calendar_dates.txt"),
        "frequencies": _read(gtfs_dir, "frequencies.txt"),
        "shapes": _read(gtfs_dir, "shapes.txt"),
        "transfers": _read(gtfs_dir, "transfers.txt"),
        "pathways": _read(gtfs_dir, "pathways.txt"),
        "levels": _read(gtfs_dir, "levels.txt"),
        "fare_attributes": _read(gtfs_dir, "fare_attributes.txt"),
        "fare_rules": _read(gtfs_dir, "fare_rules.txt"),
        "feed_info": _read(gtfs_dir, "feed_info.txt"),
    }