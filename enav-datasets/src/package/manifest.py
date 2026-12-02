"""Offline package manifest generation."""
from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List


@dataclass
class PackageManifest:
    package_id: str
    region_id: str
    package_version: str
    generated_at: str
    data_sources: List[str]
    licenses: List[str]
    supported_transport_modes: List[str]
    geographic_bounds: Dict[str, float]
    record_counts: Dict[str, int]
    file_sizes: Dict[str, int]
    checksums: Dict[str, str]
    minimum_app_version: str
    known_limitations: str


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def build_manifest(package_id, region_id, version, sources, licenses, modes, bounds, counts, files, min_app, limitations) -> PackageManifest:
    sizes = {str(k): (Path(v).stat().st_size if Path(v).exists() else 0) for k, v in files.items()}
    checksums = {str(k): (sha256_file(Path(v)) if Path(v).exists() else "") for k, v in files.items()}
    return PackageManifest(
        package_id=package_id,
        region_id=region_id,
        package_version=version,
        generated_at=datetime.now(timezone.utc).isoformat(),
        data_sources=sources,
        licenses=licenses,
        supported_transport_modes=modes,
        geographic_bounds=bounds,
        record_counts=counts,
        file_sizes=sizes,
        checksums=checksums,
        minimum_app_version=min_app,
        known_limitations=limitations,
    )


def write_manifest(m: PackageManifest, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(asdict(m), indent=2), encoding="utf-8")