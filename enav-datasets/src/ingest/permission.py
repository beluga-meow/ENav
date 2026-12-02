"""Permission gating for data sources.

A source may only be ingested if its license status is APPROVED (or APPROVED-with-attribution).
Restricted/blocked/research-only sources are refused before any download.
"""
from __future__ import annotations

from dataclasses import dataclass


@dataclass
class SourceLicense:
    license_id: str
    status: str  # APPROVED / RESTRICTED / PERMISSION_REQUIRED / BLOCKED / RESEARCH_ONLY
    redistribution: str = "unknown"
    offline_bundling: str = "unknown"


class PermissionDenied(Exception):
    """Raised when a source is not permitted for ingestion."""


def check_permission(license: SourceLicense) -> None:
    if license.status not in ("APPROVED", "APPROVED-with-attribution"):
        raise PermissionDenied(
            f"Source license '{license.license_id}' has status '{license.status}'; "
            f"ingestion refused. See docs/04_LICENSE_AUDIT.md."
        )
    if license.offline_bundling.lower() in ("no", "prohibited", "restricted"):
        raise PermissionDenied(
            f"Source '{license.license_id}' does not permit offline bundling."
        )