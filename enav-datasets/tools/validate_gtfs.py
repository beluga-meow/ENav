#!/usr/bin/env python3
"""Validate a GTFS directory. Usage: python tools/validate_gtfs.py <gtfs_dir>"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from src.validate.gtfs import validate_gtfs_dir

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: validate_gtfs.py <gtfs_dir>")
        sys.exit(2)
    r = validate_gtfs_dir(Path(sys.argv[1]))
    print("OK" if r.ok else "FAIL")
    for e in r.errors:
        print("ERROR:", e)
    for w in r.warnings:
        print("WARN:", w)
    print("Files:", ", ".join(r.files_present))
    sys.exit(0 if r.ok else 1)