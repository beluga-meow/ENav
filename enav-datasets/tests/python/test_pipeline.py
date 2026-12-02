import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT))

from src.pipeline import run_gtfs_pipeline
from src.ingest.permission import PermissionDenied

FIXTURE = ROOT / "tests" / "fixtures" / "synthetic_gtfs"


def test_pipeline_runs_on_synthetic(tmp_path):
    db = tmp_path / "test.db"
    res = run_gtfs_pipeline(FIXTURE, db, source_id="synthetic-test", license_status="APPROVED",
                            region_id="NCR", access_date="2026-01-01")
    assert db.exists()
    assert res["counts"]["stops"] == 2
    assert res["counts"]["routes"] == 1
    assert res["counts"]["trips"] == 1


def test_pipeline_refuses_restricted(tmp_path):
    db = tmp_path / "test2.db"
    try:
        run_gtfs_pipeline(FIXTURE, db, source_id="restricted", license_status="RESTRICTED", region_id="NCR")
        assert False, "expected PermissionDenied"
    except PermissionDenied:
        pass
    assert not db.exists()