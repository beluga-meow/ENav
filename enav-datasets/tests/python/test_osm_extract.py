import sqlite3
from pathlib import Path

from src.extract.osm import extract

ROOT = Path(__file__).resolve().parent.parent.parent
FIXTURE = ROOT / "tests" / "fixtures" / "osm" / "tiny.osm.pbf"


def _query(db, sql):
    conn = sqlite3.connect(db)
    try:
        return conn.execute(sql).fetchall()
    finally:
        conn.close()


def test_osm_extract_counts(tmp_path):
    db = tmp_path / "osm.db"
    counts = extract(FIXTURE, db, source_id="osm-test")
    assert db.exists()
    assert counts["stops"] == 3
    assert counts["routes"] == 2
    assert counts["relations"] == 3
    assert counts["shapes_points"] == 6
    assert counts["stop_time_rows"] == 6

    assert _query(db, "SELECT COUNT(*) FROM stops")[0][0] == 3
    assert _query(db, "SELECT COUNT(*) FROM routes")[0][0] == 2
    assert _query(db, "SELECT COUNT(*) FROM route_variants")[0][0] == 3
    assert _query(db, "SELECT COUNT(*) FROM trips")[0][0] == 3
    assert _query(db, "SELECT COUNT(*) FROM stop_times")[0][0] == 6
    assert _query(db, "SELECT COUNT(*) FROM shapes")[0][0] == 6


def test_osm_direction_pairing(tmp_path):
    db = tmp_path / "osm.db"
    extract(FIXTURE, db, source_id="osm-test")

    # Master route (osm:relation:200) has two variants with opposite directions.
    master_dirs = {r[0] for r in _query(
        db, "SELECT direction_id FROM route_variants WHERE route_id='osm:relation:200'"
    )}
    assert master_dirs == {0, 1}

    # Standalone route has a single variant with direction 0.
    standalone = _query(
        db, "SELECT direction_id FROM route_variants WHERE route_id='osm:relation:102'"
    )
    assert standalone == [(0,)]


def test_osm_unverified_and_null_times(tmp_path):
    db = tmp_path / "osm.db"
    extract(FIXTURE, db, source_id="osm-test")

    assert all(r[0] == "UNVERIFIED" for r in _query(db, "SELECT verification_status FROM stops"))
    assert all(r[0] == "UNVERIFIED" for r in _query(db, "SELECT verification_status FROM routes"))
    # stop_times carry structure only: arrival/departure are NULL.
    assert _query(db, "SELECT COUNT(*) FROM stop_times WHERE arrival_time IS NOT NULL OR departure_time IS NOT NULL")[0][0] == 0