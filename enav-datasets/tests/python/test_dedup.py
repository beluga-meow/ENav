import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT))

from src.dedup.duplicates import find_duplicate_stops, find_duplicate_routes


def test_duplicate_stops_detected():
    stops = [
        {"stop_id": "A", "stop_name": "Foo", "stop_lat": 14.6, "stop_lon": 121.0},
        {"stop_id": "B", "stop_name": "Foo", "stop_lat": 14.60001, "stop_lon": 121.00001},
    ]
    dups = find_duplicate_stops(stops)
    assert len(dups) == 1


def test_no_duplicate_routes():
    routes = [
        {"route_id": "R1", "route_short_name": "1", "route_long_name": "Route One", "agency_id": "A"},
        {"route_id": "R2", "route_short_name": "2", "route_long_name": "Route Two", "agency_id": "A"},
    ]
    assert find_duplicate_routes(routes) == []