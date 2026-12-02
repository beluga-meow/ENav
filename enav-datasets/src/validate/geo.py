"""Geographic validation for Philippine coordinates."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.config import PH_BOUNDS


def in_philippines(lat: float, lon: float) -> bool:
    min_lat, min_lon, max_lat, max_lon = PH_BOUNDS
    return min_lat <= lat <= max_lat and min_lon <= lon <= max_lon


def validate_stop_coords(lat, lon) -> tuple[bool, str]:
    try:
        la = float(lat); lo = float(lon)
    except (TypeError, ValueError):
        return False, "non-numeric coordinates"
    if not in_philippines(la, lo):
        return False, f"coordinates ({la},{lo}) outside Philippines bbox"
    return True, "ok"