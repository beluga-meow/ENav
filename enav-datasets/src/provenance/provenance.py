"""Provenance record helpers."""
from __future__ import annotations
from datetime import datetime, timezone
from typing import Dict, Any


def source_record(source_id, name, url, source_type, access_date, license_id, notes=None) -> Dict[str, Any]:
    return {
        "source_id": source_id,
        "source_name": name,
        "source_url": url,
        "source_type": source_type,
        "access_date": access_date,
        "license_id": license_id,
        "notes": notes,
    }


def verification_record(entity_type, entity_id, level, verified_by, notes=None) -> Dict[str, Any]:
    return {
        "verification_id": f"{entity_type}:{entity_id}:{level}",
        "entity_type": entity_type,
        "entity_id": entity_id,
        "verification_level": level,
        "verified_by": verified_by,
        "verified_at": datetime.now(timezone.utc).isoformat(),
        "notes": notes,
    }