from pathlib import Path
from src.validate.gtfs import validate_gtfs_dir

FIXTURE = Path(__file__).resolve().parent.parent.parent / "tests" / "fixtures" / "synthetic_gtfs"


def test_synthetic_fixture_validates():
    r = validate_gtfs_dir(FIXTURE)
    assert r.ok, r.errors
    assert "agency.txt" in r.files_present


def test_missing_dir_fails():
    r = validate_gtfs_dir(Path(__file__).resolve().parent.parent.parent / "nope_dir_xyz")
    assert not r.ok