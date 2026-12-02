"""ENav transportation data pipeline.

Usage (Python):
    from src.pipeline import run_gtfs_pipeline
    run_gtfs_pipeline(gtfs_dir, db_path, source_id, license_status, region_id)

Restricted sources are refused before any parsing.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Any

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.config import PH_BOUNDS
from src.ingest.permission import SourceLicense, check_permission, PermissionDenied
from src.validate.gtfs import validate_gtfs_dir
from src.parse.gtfs import parse_gtfs
from src.normalize.gtfs_to_enav import (
    normalize_agencies, normalize_stops, normalize_routes,
    normalize_trips, normalize_stop_times, normalize_shapes,
)
from src.dedup.duplicates import find_duplicate_stops, find_duplicate_routes
from src.export.sqlite_loader import create_db, load_all
from src.provenance.provenance import source_record, verification_record


GTFS_ROUTE_TYPE_TO_MODE = {
    "0": "lrt1", "1": "mrt", "2": "pnr", "3": "bus_city",
    "4": "ferry", "11": "bus_city", "12": "mrt",
}


def run_gtfs_pipeline(
    gtfs_dir: Path,
    db_path: Path,
    source_id: str,
    license_status: str,
    region_id: str = "NCR",
    access_date: str = None,
) -> Dict[str, Any]:
    """Run the full pipeline. Raises PermissionDenied for restricted sources."""
    access_date = access_date or datetime.now(timezone.utc).date().isoformat()

    # 1. Permission gate
    lic = SourceLicense(license_id=source_id, status=license_status)
    check_permission(lic)  # raises PermissionDenied if not allowed

    # 2. Validate
    v = validate_gtfs_dir(Path(gtfs_dir))
    if not v.ok:
        raise ValueError(f"GTFS validation failed: {v.errors}")

    # 3. Parse
    parsed = parse_gtfs(Path(gtfs_dir))

    # 4. Normalize
    agencies = normalize_agencies(parsed["agency"], source_id)
    stops = normalize_stops(parsed["stops"], region_id, source_id)
    routes = normalize_routes(parsed["routes"], source_id, region_id,
                            mode_map=GTFS_ROUTE_TYPE_TO_MODE)
    trips = normalize_trips(parsed["trips"], source_id)
    stop_times = normalize_stop_times(parsed["stop_times"])
    shapes = normalize_shapes(parsed["shapes"])

    # 5. Dedup report (non-destructive)
    dup_stops = find_duplicate_stops(stops)
    dup_routes = find_duplicate_routes(routes)

    # 6. Provenance
    src_rec = source_record(source_id, source_id, str(gtfs_dir), "gtfs", access_date, source_id)

    # 7. Export SQLite
    conn = create_db(Path(db_path))
    # license + source records FIRST (FK targets for entity rows)
    conn.execute(
        "INSERT OR IGNORE INTO source_licenses (license_id, license_name, status) VALUES (?,?,?)",
        (src_rec["license_id"], src_rec["license_id"], "APPROVED"),
    )
    conn.execute(
        "INSERT OR IGNORE INTO data_sources (source_id, source_name, source_url, source_type, access_date, license_id) VALUES (?,?,?,?,?,?)",
        (src_rec["source_id"], src_rec["source_name"], src_rec["source_url"], src_rec["source_type"], src_rec["access_date"], src_rec["license_id"]),
    )
    conn.commit()
    bundle = {
        "agencies": agencies,
        "stops": stops,
        "routes": routes,
        "trips": trips,
        "stop_times": stop_times,
        "shapes": shapes,
    }
    counts = load_all(conn, bundle)
    conn.close()

    # 8. JSON export
    json_path = Path(db_path).with_suffix(".json")
    json_path.write_text(json.dumps({
        "source_id": source_id,
        "region_id": region_id,
        "access_date": access_date,
        "counts": counts,
        "duplicate_stops": dup_stops,
        "duplicate_routes": dup_routes,
        "warnings": v.warnings,
    }, indent=2, default=str), encoding="utf-8")

    return {
        "counts": counts,
        "duplicate_stops": dup_stops,
        "duplicate_routes": dup_routes,
        "warnings": v.warnings,
    }