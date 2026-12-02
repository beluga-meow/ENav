# GTFS Import Plan

## Pipeline steps (implemented in src/)

1. Discover sources → record URL + access date (`src/ingest/discover.py`).
2. Check permissions → consult source_licenses; block if not APPROVED (`src/ingest/permission.py`).
3. Download permitted datasets only → preserve original files under data/raw/<source_id>/ (`src/ingest/download.py`).
4. Validate format → GTFS required files, CSV parsing (`src/validate/gtfs.py`).
5. Parse GTFS → typed records (`src/parse/gtfs.py`).
6. Normalize → map to ENav schema (`src/normalize/*.py`).
7. Detect duplicates → by source id + natural keys (`src/dedup/*.py`).
8. Validate geography → coordinates within Philippines bbox, valid sequences (`src/validate/geo.py`).
9. Record provenance → data_sources, verification_records (`src/provenance/*.py`).
10. Export → SQLite + JSON (`src/export/*.py`).
11. Generate package manifests + checksums (`src/package/*.py`).
12. Produce quality reports (`src/export/reports.py`).

## Safety
- Imports are idempotent and versioned; existing data compared before overwrite.
- Failed imports logged; no partial writes (transaction per dataset).
- Restricted sources are blocked at step 2; importer refuses to run on them.

## Current state
- Pipeline code implemented and tested on synthetic fixtures.
- No real permitted GTFS dataset ingested yet (pending approved source). TUMI/Sakay feeds blocked.