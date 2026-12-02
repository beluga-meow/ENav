"""Extract Philippine transit stops and route shapes from an OSM PBF into the ENav schema.

License: OpenStreetMap data is (c) OpenStreetMap contributors, licensed under ODbL 1.0.
This extractor produces UNVERIFIED, community-sourced records. No schedules or fares are
invented; stop_times are emitted with NULL arrival/departure times (structure only).
"""
from __future__ import annotations

import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import osmium
from osmium.filter import EntityFilter, KeyFilter, TagFilter, IdFilter
from osmium.osm import osm_entity_bits as bits

STOP_ROUTE_TYPES = {"bus", "trolleybus", "train", "subway", "tram", "light_rail",
                    "monorail", "ferry", "minibus", "share_taxi"}

GTFS_ROUTE_TYPE = {
    "bus": 3, "trolleybus": 11, "train": 2, "subway": 1, "tram": 0,
    "light_rail": 0, "monorail": 12, "ferry": 4, "minibus": 3, "share_taxi": 3,
}

MODE_MAP = {
    "bus": "bus_city", "trolleybus": "bus_city", "minibus": "minibus",
    "share_taxi": "uv_express", "train": "pnr", "subway": "mrt",
    "tram": "lrt1", "light_rail": "lrt1", "monorail": "mrt", "ferry": "ferry",
}


def _mode_for(route: str, tags: dict) -> str:
    net = (tags.get("network") or tags.get("operator") or "").lower()
    r = route.lower()
    if r in ("tram", "light_rail"):
        if "2" in net or "line 2" in net or "lrt-2" in net or "lrt2" in net:
            return "lrt2"
        return "lrt1"
    if r in ("train", "subway", "monorail"):
        if "lrt" in net and "1" in net:
            return "lrt1"
        if "lrt" in net and "2" in net:
            return "lrt2"
        if "mrt" in net:
            return "mrt"
        if "pnr" in net:
            return "pnr"
        return "mrt" if r == "subway" else "pnr"
    return MODE_MAP.get(r, "bus_city")


def is_stop(tags: dict) -> bool:
    pt = tags.get("public_transport")
    if pt in ("platform", "stop_position"):
        return True
    if tags.get("highway") == "bus_stop":
        return True
    if tags.get("amenity") in ("bus_station", "ferry_terminal"):
        return True
    if tags.get("railway") in ("station", "halt", "tram_stop"):
        return True
    if tags.get("aeroway") == "terminal":
        return True
    return False


def stop_name(tags: dict, osm_id: int) -> str:
    for k in ("name", "name:en", "official_name", "ref"):
        v = tags.get(k)
        if v:
            return v
    return f"OSM stop {osm_id}"


def _collect_stops_and_relations(pbf_path: str):
    stops: Dict[int, Tuple[float, float, dict]] = {}
    relations: List[Tuple[int, dict, List[Tuple[str, int, str]]]] = []
    masters: List[Tuple[int, dict, List[Tuple[str, int, str]]]] = []

    class NodeH(osmium.SimpleHandler):
        def node(self, n):
            tags = {t.k: t.v for t in n.tags}
            if is_stop(tags):
                stops[n.id] = (n.location.lat, n.location.lon, tags)

    osmium.apply(osmium.io.Reader(pbf_path), EntityFilter(bits.NODE),
                 KeyFilter("public_transport", "highway", "amenity", "railway", "aeroway"), NodeH())

    class RelH(osmium.SimpleHandler):
        def relation(self, r):
            tags = {t.k: t.v for t in r.tags}
            if tags.get("type") != "route":
                return
            route = (tags.get("route") or "").lower()
            if route not in STOP_ROUTE_TYPES:
                return
            members = [(m.type, m.ref, (m.role or "")) for m in r.members]
            relations.append((r.id, tags, members))

    osmium.apply(osmium.io.Reader(pbf_path), EntityFilter(bits.RELATION),
                 TagFilter(("type", "route")), RelH())

    class MasterH(osmium.SimpleHandler):
        def relation(self, r):
            tags = {t.k: t.v for t in r.tags}
            if tags.get("type") != "route_master":
                return
            route = (tags.get("route_master") or tags.get("route") or "").lower()
            if route and route not in STOP_ROUTE_TYPES:
                # still collect; children filtered later
                pass
            members = [(m.type, m.ref, (m.role or "")) for m in r.members]
            masters.append((r.id, tags, members))

    osmium.apply(osmium.io.Reader(pbf_path), EntityFilter(bits.RELATION),
                 TagFilter(("type", "route_master")), MasterH())
    return stops, relations, masters


def _collect_way_geometries(pbf_path: str, needed: set) -> Dict[int, List[Tuple[float, float]]]:
    geoms: Dict[int, List[Tuple[float, float]]] = {}
    if not needed:
        return geoms

    class WayH(osmium.SimpleHandler):
        def way(self, w):
            pts = [(n.location.lat, n.location.lon) for n in w.nodes if n.location.valid()]
            if pts:
                geoms[w.id] = pts

    idx = osmium.index.create_map("sparse_mem_array")
    osmium.apply(osmium.io.Reader(pbf_path), osmium.NodeLocationsForWays(idx),
                 EntityFilter(bits.WAY), IdFilter(needed), WayH())
    return geoms


def _dedupe_consecutive(pts: List[Tuple[float, float]]) -> List[Tuple[float, float]]:
    out = []
    for p in pts:
        if not out or out[-1] != p:
            out.append(p)
    return out


def extract(pbf_path: str, db_path: str, source_id: str = "osm-ph-geofabrik",
            access_date: Optional[str] = None) -> dict:
    pbf_path = str(pbf_path)
    db_path = str(db_path)
    if access_date is None:
        access_date = datetime.now(timezone.utc).date().isoformat()

    stops, relations, masters = _collect_stops_and_relations(pbf_path)

    # Map child route relation id -> master relation id
    child_to_master: Dict[int, int] = {}
    master_children: Dict[int, List[int]] = {}
    rel_ids = {r[0] for r in relations}
    rel_by_id = {r[0]: r for r in relations}
    for mid, _mtags, mmembers in masters:
        kids = [mref for (mtype, mref, _role) in mmembers if mtype == "r" and mref in rel_ids]
        if not kids:
            continue
        master_children[mid] = kids
        for k in kids:
            child_to_master[k] = mid

    # First stop id per route relation (stop order signal)
    def _first_stop_id(members):
        for mtype, mref, role in members:
            if mtype == "n" and role in ("", "stop", "platform", "stop_entry_only", "stop_exit_only"):
                return mref
        # fallback: first node member
        for mtype, mref, _role in members:
            if mtype == "n":
                return mref
        return None

    first_stop_of = {r[0]: _first_stop_id(r[2]) for r in relations}

    # Direction assignment per child: master member order, refined by stop order.
    child_direction: Dict[int, int] = {}
    for mid, kids in master_children.items():
        firsts = [first_stop_of.get(k) for k in kids]
        if len(kids) == 1:
            dirs = [0]
        elif len(kids) == 2:
            t0 = rel_by_id[kids[0]][1]
            t1 = rel_by_id[kids[1]][1]
            f0, to0 = t0.get("from"), t0.get("to")
            f1, to1 = t1.get("from"), t1.get("to")
            if f0 and to0 and f1 and to1 and f0 == to1 and to0 == f1:
                # Opposite directions: direction 0 = lexicographically smaller origin.
                dirs = [0, 1] if f0 <= f1 else [1, 0]
            elif firsts[0] is not None and firsts[0] == firsts[1]:
                # Same starting stop -> swap to keep directions distinct.
                dirs = [1, 0]
            else:
                dirs = [0, 1]
        else:
            dirs = [i % 2 for i in range(len(kids))]
        for k, d in zip(kids, dirs):
            child_direction[k] = d

    needed_ways: set = set()
    for _rid, _tags, members in relations:
        for mtype, mref, _role in members:
            if mtype == "w":
                needed_ways.add(mref)

    way_geoms = _collect_way_geometries(pbf_path, needed_ways)

    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    if os.path.exists(db_path):
        os.remove(db_path)
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA foreign_keys=ON")
    schema_path = Path(__file__).resolve().parent.parent.parent / "schemas" / "enav_transport.sql"
    conn.executescript(schema_path.read_text(encoding="utf-8"))

    conn.execute(
        "INSERT OR IGNORE INTO source_licenses (license_id, license_name, license_url, commercial_use, "
        "modification, redistribution, offline_bundling, attribution_required, status, notes) VALUES "
        "(?,?,?,?,?,?,?,?,?,?)",
        ("ODbL-1.0", "Open Database License 1.0", "https://opendatacommons.org/licenses/odbl/1.0/",
         "allowed", "allowed", "allowed", "allowed", "yes", "APPROVED",
         "ODbL: attribution required; share-alike for derived DBs."),
    )
    conn.execute(
        "INSERT OR REPLACE INTO data_sources (source_id, source_name, source_url, source_type, access_date, "
        "license_id, notes) VALUES (?,?,?,?,?,?,?)",
        (source_id, "OpenStreetMap (Geofabrik Philippines extract)",
         "https://download.geofabrik.de/asia/philippines.html", "osm", access_date, "ODbL-1.0",
         "Community-sourced, unverified. Stops, route shapes, stop sequences only (no schedules/fare)."),
    )

    conn.execute(
        "INSERT OR IGNORE INTO agencies (agency_id, agency_name, agency_timezone, source_id) VALUES (?,?,?,?)",
        ("osm", "OpenStreetMap contributors", "Asia/Manila", source_id),
    )

    for nid, (lat, lon, tags) in stops.items():
        sid = f"osm:node:{nid}"
        conn.execute(
            "INSERT OR IGNORE INTO stops (stop_id, stop_name, stop_lat, stop_lon, source_id, "
            "verification_status) VALUES (?,?,?,?,?,?)",
            (sid, stop_name(tags, nid), lat, lon, source_id, "UNVERIFIED"),
        )

    # Create route rows: one per route_master (with >=1 known child) and one per standalone route relation.
    route_count = 0
    for mid, mtags, _mmembers in masters:
        if mid not in master_children:
            continue
        route = (mtags.get("route_master") or mtags.get("route") or "bus").lower()
        if route not in STOP_ROUTE_TYPES:
            route = "bus"
        route_id = f"osm:relation:{mid}"
        short = mtags.get("ref") or mtags.get("name") or None
        longn = mtags.get("name") or mtags.get("ref") or None
        color = (mtags.get("colour") or mtags.get("color") or "").lstrip("#") or None
        if color and len(color) not in (3, 6):
            color = None
        mode_id = _mode_for(route, mtags)
        gtype = GTFS_ROUTE_TYPE.get(route, 3)
        conn.execute(
            "INSERT OR IGNORE INTO routes (route_id, agency_id, route_short_name, route_long_name, "
            "route_desc, route_type, mode_id, route_color, source_id, verification_status, is_active) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (route_id, "osm", short, longn, mtags.get("description"), gtype, mode_id, color,
             source_id, "UNVERIFIED", 1),
        )
        route_count += 1

    for rid, tags, members in relations:
        if rid in child_to_master:
            continue
        route = (tags.get("route") or "").lower()
        if route not in STOP_ROUTE_TYPES:
            continue
        route_id = f"osm:relation:{rid}"
        short = tags.get("ref") or tags.get("name") or None
        longn = tags.get("name") or tags.get("ref") or None
        color = (tags.get("colour") or tags.get("color") or "").lstrip("#") or None
        if color and len(color) not in (3, 6):
            color = None
        mode_id = _mode_for(route, tags)
        gtype = GTFS_ROUTE_TYPE.get(route, 3)
        conn.execute(
            "INSERT OR IGNORE INTO routes (route_id, agency_id, route_short_name, route_long_name, "
            "route_desc, route_type, mode_id, route_color, source_id, verification_status, is_active) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (route_id, "osm", short, longn, tags.get("description"), gtype, mode_id, color,
             source_id, "UNVERIFIED", 1),
        )
        route_count += 1

    stop_assoc = 0
    shape_pts_total = 0
    for rid, tags, members in relations:
        route = (tags.get("route") or "").lower()
        if route not in STOP_ROUTE_TYPES:
            continue
        master_id = child_to_master.get(rid)
        route_id = f"osm:relation:{master_id}" if master_id is not None else f"osm:relation:{rid}"
        direction = child_direction.get(rid, 0) if master_id is not None else 0

        route_stops: List[int] = []
        seen = set()
        for mtype, mref, role in members:
            if mtype != "n":
                continue
            if role not in ("", "stop", "platform", "stop_entry_only", "stop_exit_only"):
                if mref not in stops:
                    continue
            if mref in stops and mref not in seen:
                seen.add(mref)
                route_stops.append(mref)

        shape_id = f"osm:relation:{rid}:shape"
        shape_pts: List[Tuple[float, float]] = []
        for mtype, mref, role in members:
            if mtype != "w":
                continue
            pts = way_geoms.get(mref)
            if not pts:
                continue
            if shape_pts and shape_pts[-1] == pts[0]:
                shape_pts.extend(pts[1:])
            else:
                shape_pts.extend(pts)
        shape_pts = _dedupe_consecutive(shape_pts)
        for i, (la, lo) in enumerate(shape_pts, start=1):
            conn.execute(
                "INSERT OR IGNORE INTO shapes (shape_id, shape_pt_lat, shape_pt_lon, shape_pt_sequence) "
                "VALUES (?,?,?,?)",
                (shape_id, la, lo, i),
            )
        shape_pts_total += len(shape_pts)

        conn.execute(
            "INSERT OR IGNORE INTO route_variants (variant_id, route_id, variant_name, direction_id, "
            "shape_id, source_id) VALUES (?,?,?,?,?,?)",
            (f"osm:relation:{rid}:variant", route_id, tags.get("name"), direction, shape_id if shape_pts else None, source_id),
        )

        trip_id = f"osm:relation:{rid}:trip:0"
        conn.execute(
            "INSERT OR IGNORE INTO trips (trip_id, route_id, trip_headsign, direction_id, shape_id, source_id, "
            "verification_status) VALUES (?,?,?,?,?,?,?)",
            (trip_id, route_id, tags.get("destination") or tags.get("to"), direction,
             shape_id if shape_pts else None, source_id, "UNVERIFIED"),
        )
        for seq, nid in enumerate(route_stops, start=1):
            conn.execute(
                "INSERT OR IGNORE INTO stop_times (trip_id, stop_id, stop_sequence, arrival_time, "
                "departure_time) VALUES (?,?,?,?,?)",
                (trip_id, f"osm:node:{nid}", seq, None, None),
            )
            stop_assoc += 1

    counts = {
        "stops": len(stops),
        "routes": route_count,
        "shapes_points": shape_pts_total,
        "stop_time_rows": stop_assoc,
        "relations": len(relations),
    }
    conn.execute(
        "INSERT OR REPLACE INTO dataset_versions (version_id, dataset_name, version, generated_at, "
        "record_counts, known_limitations) VALUES (?,?,?,?,?,?)",
        ("osm-ph-1", "osm_ph_transit", "1.0.0",
         datetime.now(timezone.utc).isoformat(), json.dumps(counts),
         "Community-sourced OSM data; unverified. No schedules/fare. Stop times have NULL times."),
    )
    conn.commit()

    out_dir = Path(db_path).parent
    manifest = {
        "source_id": source_id,
        "pbf": os.path.basename(pbf_path),
        "counts": counts,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    (out_dir / "osm_extract_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    conn.close()
    return counts