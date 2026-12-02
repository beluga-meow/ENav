# License & Permission Audit (mandatory)

Every source below was inspected for: copyright owner, license, commercial use, modification, redistribution, offline bundling, attribution, API terms, rate limits, access restrictions. Statuses: APPROVED / RESTRICTED / PERMISSION_REQUIRED / BLOCKED / RESEARCH_ONLY.

## 1. sakayph/gtfs (Metro Manila jeepney/bus/train GTFS)

- URL: https://github.com/sakayph/gtfs
- Owner: Department of Transport and Communications (DOTC) — "electronic data owned and maintained by DOTC".
- License file: `LICENSE.md` = "Developer License Agreement and Terms of Use".
- Terms: limited, non-exclusive, non-assignable, non-transferable, **revocable** license; sole purpose "assisting mass transportation riders or promoting public transportation"; data "may not be copied, reproduced, downloaded or distributed in any manner, in whole or in part, without the express permission of DOTC"; no selling; termination requires deleting all data.
- Status: **RESTRICTED** (and arguably PERMISSION_REQUIRED for offline bundling).
- Decision: **NOT bundled.** May be referenced for research/coverage awareness only. Offline redistribution prohibited. Importer code provided but disabled by default; requires explicit authorization + a recorded permission artifact before use.

## 2. TUMI Datahub "GTFS: Manila" (manila.zip)

- URL: https://hub.tumidata.org/dataset/gtfs-manila
- Labelled license: Creative Commons Attribution.
- **Critical**: its `Source` metadata points to `https://github.com/sakayph/gtfs/archive/master.zip` — i.e. it is a repackaging of the restricted DOTC data. The page itself warns "License information might be outdated: Check original source for current licensing."
- Status: **RESTRICTED** (underlying source is DOTC-restricted; TUMI's CC BY label does not override DOTC's terms).
- Decision: **NOT bundled.** Treated as RESTRICTED. Do not rely on the TUMI label to redistribute.

## 3. sakayph/fares (Metro Manila fare matrices)

- URL: https://github.com/sakayph/fares
- License: none present in repository (no LICENSE file). Default copyright applies.
- Status: **BLOCKED / PERMISSION_REQUIRED**.
- Decision: **NOT bundled.** Fare matrices may only be used to understand structure. ENav's own fare engine (`../src/lib/fare.ts`) uses published LTFRB rates, not this dataset.

## 4. sakayph/p2p-gtfs (P2P bus GTFS)

- URL: https://github.com/sakayph/p2p-gtfs
- License: none present. Sources listed are government/Facebook posts.
- Status: **BLOCKED / PERMISSION_REQUIRED**.
- Decision: **NOT bundled.**

## 5. sakayph/pnr-gtfs (PNR GTFS)

- URL: https://github.com/sakayph/pnr-gtfs
- License: none present. Sources: Wikipedia, PNR website, OpenStreetMap.
- Status: **BLOCKED / PERMISSION_REQUIRED** for the compiled feed; underlying OSM portions are ODbL.
- Decision: **NOT bundled as a whole.** Could be rebuilt from OSM + verified PNR timetable with permission; not done here.

## 6. sakayph/sakayph (webapp code) and sakayph/sakay-gateway

- License: MIT (code only).
- Status: **APPROVED** for code reuse (with MIT notice), **not** for data.
- Decision: May reuse code patterns; data still restricted.

## 7. pamasahe.com

- URL: https://pamasahe.com/
- No public API; terms of use not granting redistribution.
- Status: **RESEARCH ONLY** — may be used to understand coverage gaps and identify operators/routes, never scraped or copied.
- Decision: **No ingestion.** Reference only.

## 8. OpenStreetMap

- License: ODbL 1.0.
- Commercial use: allowed; modification: allowed; redistribution: allowed with attribution + share-alike for derived databases.
- Offline bundling: allowed with attribution and ODbL compliance.
- Status: **APPROVED** (subject to ODbL attribution + share-alike).
- Decision: Approved for geography, stops, shapes where OSM has contributed data. Attribution required in-app and in package manifests.

## 9. Open Data Philippines (data.gov.ph)

- Policy: datasets offered free and without restriction unless otherwise indicated; attribution to publishing agency required.
- Status: **APPROVED-with-attribution** (verify per dataset; some datasets have different licenses).
- Decision: Approved as a candidate source; each dataset must be checked individually before ingestion. No specific transport datasets confirmed in this pass.

## 10. SafeTravelPH open data inventory

- URL: https://www.safetravelph.org/data-inventory
- Research-grade datasets (Naga, Iloilo, Baguio PUV routes, GTFS drafts, ridership).
- License: not clearly stated on the inventory page; must be confirmed per dataset.
- Status: **PERMISSION_REQUIRED** (pending license confirmation).
- Decision: Not ingested. Documented as candidate.

## 11. Official agencies (DOTr, LTFRB, LTO, PPA, MARINA, railway operators)

- LTFRB: publishes provisional authority records, route inventories, fare matrices; no clearly licensed downloadable GTFS found in this pass. FOI request path exists (foi.gov.ph).
- PPA / MARINA: port and vessel operator info; licensing terms must be confirmed.
- Rail operators (LRTA, MRTC, PNR): timetables/fare info published; reuse terms must be confirmed.
- Status: **PERMISSION_REQUIRED / RESEARCH ONLY** pending verification.
- Decision: Documented as official alternative sources. No ingestion without confirmed terms.

## 12. EACOMM expanded GTFS (inter-city buses, ferries, Cebu/Davao jeepneys)

- Commercial service; no open license found.
- Status: **BLOCKED**.
- Decision: Not used.

## Summary table

| Source | Status | Bundled? |
|---|---|---|
| sakayph/gtfs (DOTC) | RESTRICTED | No |
| TUMI GTFS: Manila | RESTRICTED (underlying) | No |
| sakayph/fares | BLOCKED | No |
| sakayph/p2p-gtfs | BLOCKED | No |
| sakayph/pnr-gtfs | BLOCKED | No |
| sakayph code (MIT) | APPROVED (code) | n/a |
| pamasahe.com | RESEARCH ONLY | No |
| OpenStreetMap | APPROVED (ODbL) | Yes (with attribution) |
| data.gov.ph | APPROVED-with-attribution | Pending verification |
| SafeTravelPH | PERMISSION_REQUIRED | No |
| Official agencies | PERMISSION_REQUIRED | No |
| EACOMM | BLOCKED | No |