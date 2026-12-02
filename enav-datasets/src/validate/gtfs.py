"""GTFS structural validation."""
from __future__ import annotations

import csv
import os
from dataclasses import dataclass
from pathlib import Path
from typing import List, Set

REQUIRED_FILES = ["agency.txt", "stops.txt", "routes.txt", "trips.txt", "stop_times.txt"]


@dataclass
class GtfsValidationResult:
    ok: bool
    errors: List[str]
    warnings: List[str]
    files_present: List[str]


def validate_gtfs_dir(gtfs_dir: Path) -> GtfsValidationResult:
    errors: List[str] = []
    warnings: List[str] = []
    present: List[str] = []
    if not gtfs_dir.is_dir():
        return GtfsValidationResult(False, [f"Not a directory: {gtfs_dir}"], [], [])
    for name in os.listdir(gtfs_dir):
        if name.endswith(".txt"):
            present.append(name)
    for rf in REQUIRED_FILES:
        if rf not in present:
            errors.append(f"Missing required file: {rf}")
    # parse CSVs and basic checks
    def read_csv(name: str):
        p = gtfs_dir / name
        if not p.exists():
            return []
        with open(p, newline="", encoding="utf-8-sig") as f:
            return list(csv.DictReader(f))

    if "agency.txt" in present:
        agencies = read_csv("agency.txt")
        if not agencies:
            errors.append("agency.txt is empty")
        for a in agencies:
            if not a.get("agency_name"):
                errors.append("agency.txt row missing agency_name")
            if not a.get("agency_timezone"):
                warnings.append("agency.txt row missing agency_timezone (defaulting Asia/Manila)")

    if "stops.txt" in present:
        stops = read_csv("stops.txt")
        ids: Set[str] = set()
        for s in stops:
            if not s.get("stop_id"):
                errors.append("stops.txt row missing stop_id")
                continue
            if s["stop_id"] in ids:
                errors.append(f"Duplicate stop_id: {s['stop_id']}")
            ids.add(s["stop_id"])
            try:
                lat = float(s["stop_lat"]); lon = float(s["stop_lon"])
            except (ValueError, TypeError):
                errors.append(f"stop {s.get('stop_id')} has invalid lat/lon")
                continue
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                errors.append(f"stop {s.get('stop_id')} coordinates out of range")

    if "routes.txt" in present:
        routes = read_csv("routes.txt")
        rids: Set[str] = set()
        for r in routes:
            if not r.get("route_id"):
                errors.append("routes.txt row missing route_id")
                continue
            if r["route_id"] in rids:
                errors.append(f"Duplicate route_id: {r['route_id']}")
            rids.add(r["route_id"])

    if "trips.txt" in present and "routes.txt" in present:
        trips = read_csv("trips.txt")
        route_ids = {r["route_id"] for r in read_csv("routes.txt") if r.get("route_id")}
        for t in trips:
            if t.get("route_id") and t["route_id"] not in route_ids:
                errors.append(f"trip {t.get('trip_id')} references unknown route {t['route_id']}")

    if "stop_times.txt" in present and "trips.txt" in present:
        stop_times = read_csv("stop_times.txt")
        trip_ids = {t["trip_id"] for t in read_csv("trips.txt") if t.get("trip_id")}
        stop_ids = {s["stop_id"] for s in read_csv("stops.txt") if s.get("stop_id")} if "stops.txt" in present else set()
        seq_seen: dict = {}
        for st in stop_times:
            if st.get("trip_id") and st["trip_id"] not in trip_ids:
                errors.append(f"stop_time references unknown trip {st['trip_id']}")
            if st.get("stop_id") and stop_ids and st["stop_id"] not in stop_ids:
                errors.append(f"stop_time references unknown stop {st['stop_id']}")
            key = (st.get("trip_id"), st.get("stop_sequence"))
            if key in seq_seen:
                errors.append(f"Duplicate stop_sequence for trip {st.get('trip_id')}: {st.get('stop_sequence')}")
            seq_seen[key] = True

    return GtfsValidationResult(len(errors) == 0, errors, warnings, sorted(present))