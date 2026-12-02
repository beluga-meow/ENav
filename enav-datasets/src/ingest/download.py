"""Download helpers.

Network access is optional; this module records what *would* be downloaded and
verifies integrity of already-present files. It never downloads restricted sources
(callers must check permission first).
"""
from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Optional


@dataclass
class DownloadRecord:
    source_id: str
    url: str
    local_path: str
    sha256: str
    bytes: int
    access_date: str


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def record_download(source_id: str, url: str, local_path: Path, access_date: str) -> DownloadRecord:
    if not local_path.exists():
        raise FileNotFoundError(f"Downloaded file not found: {local_path}")
    return DownloadRecord(
        source_id=source_id,
        url=url,
        local_path=str(local_path),
        sha256=sha256_file(local_path),
        bytes=local_path.stat().st_size,
        access_date=access_date,
    )


def write_download_manifest(record: DownloadRecord, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(asdict(record), indent=2), encoding="utf-8")