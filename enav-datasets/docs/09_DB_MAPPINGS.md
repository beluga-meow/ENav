# ENav Database Mappings

## GTFS → ENav
- agency.txt → agencies
- routes.txt → routes (mode_id derived from route_type mapping)
- trips.txt → trips
- stops.txt → stops
- stop_times.txt → stop_times
- calendar.txt → calendars
- calendar_dates.txt → calendar_dates
- frequencies.txt → frequencies
- shapes.txt → shapes
- transfers.txt → transfers
- pathways.txt → pathways
- levels.txt → levels
- fare_attributes.txt → fare_attributes
- fare_rules.txt → fare_rules
- feed_info.txt → dataset_versions (metadata)

## ENav extensions
- Geographic framework: regions, provinces, cities, municipalities, barangays (from PSA/OSM).
- operators (from agency/operator data + official sources).
- transport_modes (seeded categories).
- terminals, ports, airports (from official/OSM).
- route_variants (GTFS trip direction/shape variants).
- fare_records (ENav-specific fare entries with verification metadata).
- service_alerts (cancellations/resumptions/advisories).
- Provenance: data_sources, source_licenses, verification_records, dataset_versions, package_manifests.

## Route type → mode mapping (GTFS route_type)
- 0 → tram/streetcar/light rail (LRT)
- 1 → subway/metro (MRT)
- 2 → rail (PNR)
- 3 → bus (city/provincial/P2P)
- 4 → ferry (ferry/RORO)
- 5 → cable tram
- 6 → aerial lift
- 7 → funicular
- 11 → trolleybus
- 12 → monorail
Jeepney/UV Express/tricycle are not standard GTFS route_types; mapped via ENav transport_modes and mode_id.

## Verification status flow
Imported records default to UNVERIFIED. Status upgraded only with evidence (OFFICIAL_VERIFIED / SOURCE_VERIFIED / COMMUNITY_VERIFIED). Restricted-source records are never imported.