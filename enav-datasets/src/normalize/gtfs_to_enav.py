"""Normalize parsed GTFS dicts into ENav table row dicts.

Provenance fields (source_id, verification_status) are left for the caller to fill.
"""
from __future__ import annotations
from typing import Any, Dict, List


def normalize_agencies(rows: List[Dict[str, str]], source_id: str) -> List[Dict[str, Any]]:
    out = []
    for r in rows:
        out.append({
            "agency_id": r.get("agency_id"),
            "agency_name": r.get("agency_name"),
            "agency_url": r.get("agency_url"),
            "agency_timezone": r.get("agency_timezone") or "Asia/Manila",
            "agency_lang": r.get("agency_lang"),
            "agency_phone": r.get("agency_phone"),
            "agency_fare_url": r.get("agency_fare_url"),
            "source_id": source_id,
        })
    return out


def normalize_stops(rows: List[Dict[str, str]], region_id: str, source_id: str) -> List[Dict[str, Any]]:
    out = []
    for r in rows:
        out.append({
            "stop_id": r.get("stop_id"),
            "stop_code": r.get("stop_code"),
            "stop_name": r.get("stop_name"),
            "stop_desc": r.get("stop_desc"),
            "stop_lat": _float(r.get("stop_lat")),
            "stop_lon": _float(r.get("stop_lon")),
            "zone_id": r.get("zone_id"),
            "stop_url": r.get("stop_url"),
            "location_type": _int(r.get("location_type"), 0),
            "parent_station": r.get("parent_station") or None,
            "wheelchair_boarding": _int_or_none(r.get("wheelchair_boarding")),
            "region_id": region_id,
            "source_id": source_id,
            "verification_status": "UNVERIFIED",
        })
    return out


def normalize_routes(rows, source_id, region_id, mode_map=None) -> List[Dict[str, Any]]:
    mode_map = mode_map or {}
    out = []
    for r in rows:
        rt = r.get("route_type")
        mode_id = mode_map.get(rt, None)
        out.append({
            "route_id": r.get("route_id"),
            "agency_id": r.get("agency_id"),
            "operator_id": None,
            "route_short_name": r.get("route_short_name"),
            "route_long_name": r.get("route_long_name"),
            "route_desc": r.get("route_desc"),
            "route_type": _int_or_none(rt),
            "mode_id": mode_id,
            "route_url": r.get("route_url"),
            "route_color": r.get("route_color"),
            "route_text_color": r.get("route_text_color"),
            "region_id": region_id,
            "source_id": source_id,
            "verification_status": "UNVERIFIED",
            "is_active": 1,
        })
    return out


def normalize_trips(rows, source_id) -> List[Dict[str, Any]]:
    out = []
    for r in rows:
        out.append({
            "trip_id": r.get("trip_id"),
            "route_id": r.get("route_id"),
            "service_id": r.get("service_id"),
            "trip_headsign": r.get("trip_headsign"),
            "trip_short_name": r.get("trip_short_name"),
            "direction_id": _int_or_none(r.get("direction_id")),
            "block_id": r.get("block_id"),
            "shape_id": r.get("shape_id"),
            "wheelchair_accessible": _int_or_none(r.get("wheelchair_accessible")),
            "bikes_allowed": _int_or_none(r.get("bikes_allowed")),
            "source_id": source_id,
            "verification_status": "UNVERIFIED",
        })
    return out


def normalize_stop_times(rows) -> List[Dict[str, Any]]:
    out = []
    for r in rows:
        out.append({
            "trip_id": r.get("trip_id"),
            "stop_id": r.get("stop_id"),
            "stop_sequence": int(r.get("stop_sequence") or 0),
            "arrival_time": r.get("arrival_time"),
            "departure_time": r.get("departure_time"),
            "stop_headsign": r.get("stop_headsign"),
            "pickup_type": _int(r.get("pickup_type"), 0),
            "drop_off_type": _int(r.get("drop_off_type"), 0),
            "shape_dist_traveled": _float(r.get("shape_dist_traveled")),
            "timepoint": _int_or_none(r.get("timepoint")),
        })
    return out


def normalize_shapes(rows) -> List[Dict[str, Any]]:
    out = []
    for r in rows:
        out.append({
            "shape_id": r.get("shape_id"),
            "shape_pt_lat": _float(r.get("shape_pt_lat")),
            "shape_pt_lon": _float(r.get("shape_pt_lon")),
            "shape_pt_sequence": int(r.get("shape_pt_sequence") or 0),
            "shape_dist_traveled": _float(r.get("shape_dist_traveled")),
        })
    return out


def _float(v):
    if v is None or v == "":
        return None
    try:
        return float(v)
    except ValueError:
        return None


def _int(v, default=0):
    if v is None or v == "":
        return default
    try:
        return int(v)
    except ValueError:
        try:
            return int(float(v))
        except ValueError:
            return default


def _int_or_none(v):
    if v is None or v == "":
        return None
    try:
        return int(v)
    except ValueError:
        try:
            return int(float(v))
        except ValueError:
            return None