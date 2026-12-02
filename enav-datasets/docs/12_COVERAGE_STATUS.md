# Coverage Status (honest)

## Geographic framework
- All 17 regions seeded (factual reference data). Provinces/cities NOT yet seeded beyond structure (can be populated from PSA PSGC without transit data).

## Transit data
- OSM (ODbL 1.0, Geofabrik Philippines extract) — UNVERIFIED community-sourced:
  - Stops: 13,553 (stop positions/platforms).
  - Routes: 1,121 (464 route_master groups + standalone); 1,632 route variants/directions.
  - Route shapes: 2,378,471 points.
  - Trips: 1,632; stop_times: 17,114 (NULL arrival/departure times — structure only).
  - Schedules/calendars: 0 (not invented).
  - Fares: 0 verified fare_records (ENav's app fare engine uses published LTFRB minimums as estimates, separate from this dataset).
  - Transfers: 0 verified (none inferred from proximity).
  - Terminals/ports/airports: 0 verified records.

## Verification
- OSM data imported via `tools/extract_osm.py` into `data/normalized/osm_ph.db`, marked UNVERIFIED.
- Restricted sources are NOT bundled; ODbL attribution required.

## Conclusion
Nationwide coverage is NOT claimed. Architecture and tooling are ready; data population requires approved sources and (for restricted sources) explicit authorization.