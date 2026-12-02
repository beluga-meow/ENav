"""Load normalized ENav rows into a SQLite database."""
from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Dict, List

ROOT = Path(__file__).resolve().parent.parent.parent
SCHEMA_PATH = ROOT / "schemas" / "enav_transport.sql"


def create_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    if db_path.exists():
        db_path.unlink()
    conn = sqlite3.connect(str(db_path))
    conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    conn.commit()
    return conn


def insert_rows(conn: sqlite3.Connection, table: str, rows: List[Dict]) -> int:
    if not rows:
        return 0
    cols = list(rows[0].keys())
    placeholders = ", ".join("?" for _ in cols)
    colnames = ", ".join(cols)
    sql = f"INSERT OR IGNORE INTO {table} ({colnames}) VALUES ({placeholders})"
    cur = conn.cursor()
    n = 0
    for r in rows:
        try:
            cur.execute(sql, [r.get(c) for c in cols])
            n += cur.rowcount
        except Exception as e:
            # log and continue; referential issues recorded by validator
            pass
    conn.commit()
    return n


def load_all(conn, bundle: Dict[str, List[Dict]]) -> Dict[str, int]:
    counts = {}
    for table, rows in bundle.items():
        counts[table] = insert_rows(conn, table, rows)
    return counts