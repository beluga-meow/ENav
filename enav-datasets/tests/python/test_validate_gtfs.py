import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT))

from src.validate.gtfs import validate_gtfs_dir

FIXTURE = ROOT / "tests" / "fixtures" / "synthetic_gtfs"


def test_synthetic_fixture_validates():
    r = validate_gtfs_dir(FIXTURE)
    assert r.ok, r.errors
    assert "agency.txt" in r.files_present


def test_missing_dir_fails():
    r = validate_gtfs_dir(ROOT / "nope_dir_xyz")
    assert not r.ok