"""Duplicate detection helpers."""
from __future__ import annotations
from typing import List, Dict, Any, Tuple


def find_duplicate_stops(stops: List[Dict[str, Any]]) -> List[Tuple[str, str]]:
    """Return pairs of stop_ids that share name+rounded coords."""
    seen: dict = {}
    dups = []
    for s in stops:
        key = ( (s.get("stop_name") or "").strip().lower(),
                round(s.get("stop_lat") or 0, 4),
                round(s.get("stop_lon") or 0, 4) )
        if key in seen:
            dups.append((seen[key], s.get("stop_id")))
        else:
            seen[key] = s.get("stop_id")
    return dups


def find_duplicate_routes(routes: List[Dict[str, Any]]) -> List[Tuple[str, str]]:
    seen: dict = {}
    dups = []
    for r in routes:
        key = ( (r.get("route_short_name") or "").strip().lower(),
                (r.get("route_long_name") or "").strip().lower(),
                r.get("agency_id") )
        if key in seen and key != (None, None, None):
            dups.append((seen[key], r.get("route_id")))
        else:
            seen[key] = r.get("route_id")
    return dups