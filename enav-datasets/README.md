# ENav Transportation Dataset System

**Everyone's Navigation — Philippine Transportation Data Workspace**

This directory is a **separate development workspace** for researching, auditing, normalizing, validating, and packaging Philippine transportation data for ENav. It is deliberately isolated from the production web app (`../src`, `../public`) so that data work never changes production infrastructure.

## Status (honest)

- Architecture, schema, import pipeline, validators, packaging, and integration modules: **implemented**.
- Source research and license audit: **documented** (`docs/`).
- Verified, redistributable production datasets bundled: **none yet**. Every transit dataset identified so far is either restricted (DOTC/Sakay GTFS), research-only (pamasahe.com), or unverified. See `docs/04_LICENSE_AUDIT.md` and `docs/12_COVERAGE_STATUS.md`.
- Nationwide coverage: **not claimed**. Geographic framework is seeded (regions/provinces) as factual reference data; transit tables are empty pending approved sources.

## Legal position (read first)

- `sakayph/gtfs` (and the TUMI repackaging of it) is governed by the **DOTC Developer License Agreement**: limited, non-exclusive, non-transferable, **revocable**; data "may not be copied, reproduced, downloaded or distributed in any manner" without express permission. **Not bundled.** Marked RESTRICTED.
- `pamasahe.com`: no public API; **research only**, no scraping, no copying.
- OpenStreetMap: **ODbL** — usable with attribution + share-alike (geography/stops where contributed).
- `data.gov.ph`: free reuse with attribution to the publishing agency (verify per dataset).
- Official agencies (LTFRB, PPA, MARINA, rail operators): permission/terms must be confirmed per dataset.

See `docs/04_LICENSE_AUDIT.md` and `docs/05_SOURCE_REGISTER.md`.

## Structure

```
enav-datasets/
├── docs/          # reports: sources, licenses, coverage, plans
├── schemas/       # SQLite DDL + GTFS notes
├── data/          # raw/ (gitignored), normalized/ (gitignored), seed/
├── src/           # Python import/validation pipeline
├── integration/   # TypeScript modules for the ENav app (not wired into app yet)
├── tools/         # standalone validators/generators
├── tests/         # pytest (python) + fixtures
├── manifests/     # example package manifests
├── scripts/       # convenience scripts
└── reports/       # generated (gitignored except committed samples)
```

## Quick start

```bash
cd enav-datasets
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest tests/python -q
```

## Core rules

1. Never fabricate route, fare, or schedule records.
2. Never bundle restricted data.
3. Every imported record carries provenance (source, license, collection date, verification level).
4. A region with no verified data is marked incomplete, never "covered".
5. Tests must pass before claiming a pipeline works.

## Related

- ENav app: `../` (Vite + React + TS)
- Architecture: `../docs/ARCHITECTURE.md`
- Android setup: `../docs/ANDROID_SETUP.md`