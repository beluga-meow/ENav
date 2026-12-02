"""Configuration for the ENav transportation dataset pipeline."""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
NORMALIZED_DIR = DATA_DIR / "normalized"
SEED_DIR = DATA_DIR / "seed"
SCHEMA_PATH = ROOT / "schemas" / "enav_transport.sql"
MANIFESTS_DIR = ROOT / "manifests"
REPORTS_DIR = ROOT / "reports"

PH_BBOX = (4.5, 126.5, 21.5, 116.0)  # (min_lat, max_lon? no) -> (min_lat, min_lon, max_lat, max_lon)
PH_BOUNDS = (4.5, 116.0, 21.5, 126.6)  # min_lat, min_lon, max_lat, max_lon

VERIFICATION_LEVELS = [
    "OFFICIAL_VERIFIED",
    "SOURCE_VERIFIED",
    "COMMUNITY_VERIFIED",
    "UNVERIFIED",
    "HISTORICAL",
    "ESTIMATED",
    "OUTDATED",
]

LICENSE_STATUS_ALLOWED = {"APPROVED", "APPROVED-with-attribution"}

TIMEZONE = "Asia/Manila"