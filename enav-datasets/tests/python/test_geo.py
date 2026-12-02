import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT))

from src.validate.geo import in_philippines, validate_stop_coords


def test_manila_in_ph():
    assert in_philippines(14.5995, 120.9842)


def test_outside_ph():
    assert not in_philippines(0.0, 0.0)


def test_validate_coords():
    ok, msg = validate_stop_coords(14.6, 121.0)
    assert ok
    ok2, _ = validate_stop_coords(100.0, 100.0)
    assert not ok2