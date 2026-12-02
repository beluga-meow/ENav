import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT))

from src.ingest.permission import SourceLicense, check_permission, PermissionDenied


def test_approved_passes():
    check_permission(SourceLicense(license_id="x", status="APPROVED", offline_bundling="allowed"))


def test_restricted_raises():
    try:
        check_permission(SourceLicense(license_id="x", status="RESTRICTED"))
        assert False, "expected PermissionDenied"
    except PermissionDenied:
        pass


def test_blocked_raises():
    try:
        check_permission(SourceLicense(license_id="x", status="BLOCKED"))
        assert False
    except PermissionDenied:
        pass