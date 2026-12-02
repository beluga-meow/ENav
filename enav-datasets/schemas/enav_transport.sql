-- ENav Transportation Dataset — SQLite schema (offline)
-- Version: 1.0.0
-- Timezone: Asia/Manila for local times; stored as TEXT ISO-8601 with offset where applicable.
-- All timestamps are UTC unless noted.

PRAGMA foreign_keys = ON;

-- ============================================================
-- Geographic framework
-- ============================================================
CREATE TABLE IF NOT EXISTS regions (
    region_id       TEXT PRIMARY KEY,
    region_code     TEXT NOT NULL UNIQUE,
    region_name     TEXT NOT NULL,
    island_group    TEXT,            -- Luzon / Visayas / Mindanao
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS provinces (
    province_id     TEXT PRIMARY KEY,
    region_id       TEXT NOT NULL REFERENCES regions(region_id),
    province_name   TEXT NOT NULL,
    psgc_code       TEXT,
    UNIQUE(region_id, province_name)
);

CREATE TABLE IF NOT EXISTS cities (
    city_id         TEXT PRIMARY KEY,
    province_id     TEXT REFERENCES provinces(province_id),
    region_id       TEXT NOT NULL REFERENCES regions(region_id),
    city_name       TEXT NOT NULL,
    city_type       TEXT,            -- city / municipality
    psgc_code       TEXT,
    lat             REAL,
    lon             REAL,
    UNIQUE(region_id, city_name)
);

CREATE TABLE IF NOT EXISTS municipalities (
    municipality_id TEXT PRIMARY KEY,
    province_id     TEXT REFERENCES provinces(province_id),
    region_id       TEXT NOT NULL REFERENCES regions(region_id),
    municipality_name TEXT NOT NULL,
    psgc_code       TEXT,
    lat             REAL,
    lon             REAL
);

CREATE TABLE IF NOT EXISTS barangays (
    barangay_id     TEXT PRIMARY KEY,
    city_id         TEXT REFERENCES cities(city_id),
    municipality_id TEXT REFERENCES municipalities(municipality_id),
    barangay_name   TEXT NOT NULL,
    psgc_code       TEXT,
    lat             REAL,
    lon             REAL
);

-- ============================================================
-- Operators / agencies
-- ============================================================
CREATE TABLE IF NOT EXISTS operators (
    operator_id     TEXT PRIMARY KEY,
    operator_name   TEXT NOT NULL,
    operator_type   TEXT,            -- government / private / cooperative
    contact         TEXT,
    website         TEXT,
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

CREATE TABLE IF NOT EXISTS agencies (
    agency_id       TEXT PRIMARY KEY,
    agency_name     TEXT NOT NULL,
    agency_url      TEXT,
    agency_timezone TEXT NOT NULL DEFAULT 'Asia/Manila',
    agency_lang     TEXT,
    agency_phone    TEXT,
    agency_fare_url TEXT,
    source_id       TEXT REFERENCES data_sources(source_id)
);

-- ============================================================
-- Transport modes
-- ============================================================
CREATE TABLE IF NOT EXISTS transport_modes (
    mode_id         TEXT PRIMARY KEY,
    mode_name       TEXT NOT NULL UNIQUE,
    mode_category   TEXT,            -- urban / rail / intercity / maritime / air / walk
    description     TEXT
);

-- ============================================================
-- Core GTFS-aligned tables
-- ============================================================
CREATE TABLE IF NOT EXISTS routes (
    route_id        TEXT PRIMARY KEY,
    agency_id       TEXT REFERENCES agencies(agency_id),
    operator_id     TEXT REFERENCES operators(operator_id),
    route_short_name TEXT,
    route_long_name TEXT,
    route_desc      TEXT,
    route_type      INTEGER,         -- GTFS route_type
    mode_id         TEXT REFERENCES transport_modes(mode_id),
    route_url       TEXT,
    route_color     TEXT,
    route_text_color TEXT,
    region_id       TEXT REFERENCES regions(region_id),
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED',
    is_active       INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS route_variants (
    variant_id      TEXT PRIMARY KEY,
    route_id        TEXT NOT NULL REFERENCES routes(route_id) ON DELETE CASCADE,
    variant_name    TEXT,
    direction_id    INTEGER,
    shape_id        TEXT,
    service_id      TEXT,
    source_id       TEXT REFERENCES data_sources(source_id)
);

CREATE TABLE IF NOT EXISTS stops (
    stop_id         TEXT PRIMARY KEY,
    stop_code       TEXT,
    stop_name       TEXT NOT NULL,
    stop_desc       TEXT,
    stop_lat        REAL NOT NULL,
    stop_lon        REAL NOT NULL,
    zone_id         TEXT,
    stop_url        TEXT,
    location_type   INTEGER DEFAULT 0,
    parent_station  TEXT REFERENCES stops(stop_id),
    wheelchair_boarding INTEGER,
    region_id       TEXT REFERENCES regions(region_id),
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

CREATE TABLE IF NOT EXISTS trips (
    trip_id         TEXT PRIMARY KEY,
    route_id        TEXT NOT NULL REFERENCES routes(route_id) ON DELETE CASCADE,
    service_id      TEXT,
    trip_headsign   TEXT,
    trip_short_name TEXT,
    direction_id    INTEGER,
    block_id        TEXT,
    shape_id        TEXT,
    wheelchair_accessible INTEGER,
    bikes_allowed   INTEGER,
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

CREATE TABLE IF NOT EXISTS stop_times (
    trip_id         TEXT NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    stop_id         TEXT NOT NULL REFERENCES stops(stop_id),
    stop_sequence   INTEGER NOT NULL,
    arrival_time    TEXT,
    departure_time  TEXT,
    stop_headsign   TEXT,
    pickup_type     INTEGER DEFAULT 0,
    drop_off_type   INTEGER DEFAULT 0,
    shape_dist_traveled REAL,
    timepoint       INTEGER,
    PRIMARY KEY (trip_id, stop_sequence)
);

CREATE TABLE IF NOT EXISTS calendars (
    service_id      TEXT PRIMARY KEY,
    monday          INTEGER NOT NULL DEFAULT 0,
    tuesday         INTEGER NOT NULL DEFAULT 0,
    wednesday       INTEGER NOT NULL DEFAULT 0,
    thursday        INTEGER NOT NULL DEFAULT 0,
    friday          INTEGER NOT NULL DEFAULT 0,
    saturday        INTEGER NOT NULL DEFAULT 0,
    sunday          INTEGER NOT NULL DEFAULT 0,
    start_date      TEXT NOT NULL,
    end_date        TEXT NOT NULL,
    source_id       TEXT REFERENCES data_sources(source_id)
);

CREATE TABLE IF NOT EXISTS calendar_dates (
    service_id      TEXT NOT NULL REFERENCES calendars(service_id) ON DELETE CASCADE,
    date            TEXT NOT NULL,
    exception_type  INTEGER NOT NULL,
    PRIMARY KEY (service_id, date)
);

CREATE TABLE IF NOT EXISTS frequencies (
    trip_id         TEXT NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    start_time      TEXT NOT NULL,
    end_time        TEXT NOT NULL,
    headway_secs    INTEGER NOT NULL,
    exact_times     INTEGER DEFAULT 0,
    PRIMARY KEY (trip_id, start_time)
);

CREATE TABLE IF NOT EXISTS shapes (
    shape_id        TEXT NOT NULL,
    shape_pt_lat    REAL NOT NULL,
    shape_pt_lon    REAL NOT NULL,
    shape_pt_sequence INTEGER NOT NULL,
    shape_dist_traveled REAL,
    PRIMARY KEY (shape_id, shape_pt_sequence)
);

CREATE TABLE IF NOT EXISTS transfers (
    from_stop_id    TEXT NOT NULL REFERENCES stops(stop_id),
    to_stop_id      TEXT NOT NULL REFERENCES stops(stop_id),
    transfer_type   INTEGER NOT NULL DEFAULT 0,
    min_transfer_time INTEGER,
    from_route_id   TEXT REFERENCES routes(route_id),
    to_route_id     TEXT REFERENCES routes(route_id),
    from_trip_id    TEXT REFERENCES trips(trip_id),
    to_trip_id      TEXT REFERENCES trips(trip_id),
    walking_distance_m REAL,
    walking_duration_s INTEGER,
    transfer_kind   TEXT,            -- same_stop / walking / timed
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED',
    source_id       TEXT REFERENCES data_sources(source_id),
    PRIMARY KEY (from_stop_id, to_stop_id, transfer_type)
);

CREATE TABLE IF NOT EXISTS pathways (
    pathway_id      TEXT PRIMARY KEY,
    from_stop_id    TEXT NOT NULL REFERENCES stops(stop_id),
    to_stop_id      TEXT NOT NULL REFERENCES stops(stop_id),
    pathway_mode    INTEGER NOT NULL,
    is_bidirectional INTEGER DEFAULT 0,
    length          REAL,
    traversal_time  INTEGER,
    stair_count     INTEGER,
    max_slope       REAL,
    min_width       REAL,
    signposted_as   TEXT,
    reversed_signposted_as TEXT,
    source_id       TEXT REFERENCES data_sources(source_id)
);

CREATE TABLE IF NOT EXISTS levels (
    level_id        TEXT PRIMARY KEY,
    level_index     REAL NOT NULL,
    level_name      TEXT
);

-- ============================================================
-- ENav extensions: terminals, ports, airports
-- ============================================================
CREATE TABLE IF NOT EXISTS terminals (
    terminal_id     TEXT PRIMARY KEY,
    terminal_name   TEXT NOT NULL,
    terminal_type   TEXT,            -- bus / jeepney / uv / multimodal
    city_id         TEXT REFERENCES cities(city_id),
    region_id       TEXT REFERENCES regions(region_id),
    lat             REAL,
    lon             REAL,
    address         TEXT,
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

CREATE TABLE IF NOT EXISTS ports (
    port_id         TEXT PRIMARY KEY,
    port_name       TEXT NOT NULL,
    port_type       TEXT,            -- ferry / roro / cargo-passenger
    city_id         TEXT REFERENCES cities(city_id),
    region_id       TEXT REFERENCES regions(region_id),
    lat             REAL,
    lon             REAL,
    address         TEXT,
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

CREATE TABLE IF NOT EXISTS airports (
    airport_id      TEXT PRIMARY KEY,
    airport_name    TEXT NOT NULL,
    iata_code       TEXT,
    icao_code       TEXT,
    city_id         TEXT REFERENCES cities(city_id),
    region_id       TEXT REFERENCES regions(region_id),
    lat             REAL,
    lon             REAL,
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

-- ============================================================
-- Fare system
-- ============================================================
CREATE TABLE IF NOT EXISTS fare_attributes (
    fare_id         TEXT PRIMARY KEY,
    price           REAL NOT NULL,
    currency_type   TEXT NOT NULL DEFAULT 'PHP',
    payment_method  INTEGER,
    transfers        INTEGER,
    agency_id       TEXT REFERENCES agencies(agency_id),
    transfer_duration INTEGER,
    source_id       TEXT REFERENCES data_sources(source_id)
);

CREATE TABLE IF NOT EXISTS fare_rules (
    fare_id         TEXT NOT NULL REFERENCES fare_attributes(fare_id) ON DELETE CASCADE,
    route_id        TEXT REFERENCES routes(route_id),
    origin_id       TEXT REFERENCES stops(stop_id),
    destination_id  TEXT REFERENCES stops(stop_id),
    contains_id     TEXT REFERENCES stops(stop_id),
    PRIMARY KEY (fare_id, route_id, origin_id, destination_id, contains_id)
);

CREATE TABLE IF NOT EXISTS fare_records (
    fare_record_id  TEXT PRIMARY KEY,
    mode_id         TEXT REFERENCES transport_modes(mode_id),
    route_id        TEXT REFERENCES routes(route_id),
    operator_id     TEXT REFERENCES operators(operator_id),
    fare_type       TEXT NOT NULL,   -- regular / student / senior / pwd / distance / fixed / minimum
    amount          REAL NOT NULL,
    currency        TEXT NOT NULL DEFAULT 'PHP',
    effective_date  TEXT,
    expiry_date     TEXT,
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED',
    source_id       TEXT REFERENCES data_sources(source_id),
    last_verified_date TEXT,
    notes           TEXT
);

-- ============================================================
-- Service alerts
-- ============================================================
CREATE TABLE IF NOT EXISTS service_alerts (
    alert_id        TEXT PRIMARY KEY,
    route_id        TEXT REFERENCES routes(route_id),
    stop_id         TEXT REFERENCES stops(stop_id),
    alert_type      TEXT,            -- cancellation / resumption / delay / advisory
    header_text     TEXT,
    description     TEXT,
    start_time      TEXT,
    end_time        TEXT,
    source_id       TEXT REFERENCES data_sources(source_id),
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED'
);

-- ============================================================
-- Provenance & quality
-- ============================================================
CREATE TABLE IF NOT EXISTS data_sources (
    source_id       TEXT PRIMARY KEY,
    source_name     TEXT NOT NULL,
    source_url      TEXT,
    source_type     TEXT,            -- website / github / api / official / osm / derived
    access_date     TEXT,
    license_id      TEXT REFERENCES source_licenses(license_id),
    notes           TEXT
);

CREATE TABLE IF NOT EXISTS source_licenses (
    license_id      TEXT PRIMARY KEY,
    license_name    TEXT NOT NULL,
    license_url     TEXT,
    commercial_use  TEXT,            -- allowed / restricted / unknown
    modification    TEXT,
    redistribution  TEXT,
    offline_bundling TEXT,
    attribution_required TEXT,
    status          TEXT NOT NULL,   -- APPROVED / RESTRICTED / PERMISSION_REQUIRED / BLOCKED / RESEARCH_ONLY
    notes           TEXT
);

CREATE TABLE IF NOT EXISTS verification_records (
    verification_id TEXT PRIMARY KEY,
    entity_type     TEXT NOT NULL,   -- route / stop / fare / schedule / ...
    entity_id       TEXT NOT NULL,
    verification_level TEXT NOT NULL, -- OFFICIAL_VERIFIED / SOURCE_VERIFIED / COMMUNITY_VERIFIED / UNVERIFIED / HISTORICAL / ESTIMATED / OUTDATED
    verified_by     TEXT,
    verified_at     TEXT NOT NULL,
    notes           TEXT
);

CREATE TABLE IF NOT EXISTS dataset_versions (
    version_id      TEXT PRIMARY KEY,
    dataset_name    TEXT NOT NULL,
    version         TEXT NOT NULL,
    generated_at    TEXT NOT NULL,
    region_id       TEXT REFERENCES regions(region_id),
    record_counts   TEXT,            -- JSON
    checksum        TEXT,
    known_limitations TEXT
);

CREATE TABLE IF NOT EXISTS package_manifests (
    manifest_id     TEXT PRIMARY KEY,
    package_id      TEXT NOT NULL,
    region_id       TEXT REFERENCES regions(region_id),
    package_version TEXT NOT NULL,
    generated_at    TEXT NOT NULL,
    supported_modes TEXT,            -- JSON array
    geographic_bounds TEXT,          -- JSON {minLat,minLon,maxLat,maxLon}
    record_counts   TEXT,            -- JSON
    file_sizes      TEXT,            -- JSON
    checksums       TEXT,            -- JSON
    minimum_app_version TEXT,
    known_limitations TEXT,
    data_sources    TEXT             -- JSON array of source_ids
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_routes_region ON routes(region_id);
CREATE INDEX IF NOT EXISTS idx_routes_mode ON routes(mode_id);
CREATE INDEX IF NOT EXISTS idx_stops_region ON stops(region_id);
CREATE INDEX IF NOT EXISTS idx_stops_coords ON stops(stop_lat, stop_lon);
CREATE INDEX IF NOT EXISTS idx_trips_route ON trips(route_id);
CREATE INDEX IF NOT EXISTS idx_stop_times_trip ON stop_times(trip_id);
CREATE INDEX IF NOT EXISTS idx_stop_times_stop ON stop_times(stop_id);
CREATE INDEX IF NOT EXISTS idx_shapes_id ON shapes(shape_id);
CREATE INDEX IF NOT EXISTS idx_fare_records_mode ON fare_records(mode_id);
CREATE INDEX IF NOT EXISTS idx_fare_records_route ON fare_records(route_id);
CREATE INDEX IF NOT EXISTS idx_transfers_from ON transfers(from_stop_id);
CREATE INDEX IF NOT EXISTS idx_transfers_to ON transfers(to_stop_id);
CREATE INDEX IF NOT EXISTS idx_cities_region ON cities(region_id);
CREATE INDEX IF NOT EXISTS idx_provinces_region ON provinces(region_id);

-- ============================================================
-- Seed: transport modes (factual categories, not routes)
-- ============================================================
INSERT OR IGNORE INTO transport_modes (mode_id, mode_name, mode_category, description) VALUES
 ('jeepney_traditional','Traditional Jeepney','urban','Traditional public utility jeepney'),
 ('jeepney_modern','Modern Jeepney','urban','Modern PUJ / e-jeepney'),
 ('bus_city','City Bus','urban','City / municipal bus'),
 ('bus_p2p','P2P Bus','urban','Point-to-point premium bus'),
 ('bus_provincial','Provincial Bus','intercity','Intercity / provincial bus'),
 ('uv_express','UV Express','urban','UV Express van service'),
 ('minibus','Minibus','urban','Minibus / Filcab'),
 ('tricycle','Tricycle','urban','Motorized tricycle (where verified)'),
 ('mrt','MRT','rail','Metro Rail Transit'),
 ('lrt1','LRT Line 1','rail','Light Rail Transit Line 1'),
 ('lrt2','LRT Line 2','rail','Light Rail Transit Line 2'),
 ('pnr','PNR','rail','Philippine National Railways (where operating)'),
 ('ferry','Ferry','maritime','Passenger ferry'),
 ('roro','RORO','maritime','Roll-on/roll-off ferry'),
 ('airport_bus','Airport Bus','air','Airport bus / shuttle'),
 ('walk','Walk','walk','Pedestrian connection');

-- ============================================================
-- Seed: regions (factual geographic framework)
-- ============================================================
INSERT OR IGNORE INTO regions (region_id, region_code, region_name, island_group) VALUES
 ('NCR','NCR','National Capital Region','Luzon'),
 ('CAR','CAR','Cordillera Administrative Region','Luzon'),
 ('R1','R1','Ilocos Region','Luzon'),
 ('R2','R2','Cagayan Valley','Luzon'),
 ('R3','R3','Central Luzon','Luzon'),
 ('R4A','R4A','CALABARZON','Luzon'),
 ('R4B','R4B','MIMAROPA','Luzon'),
 ('R5','R5','Bicol Region','Luzon'),
 ('R6','R6','Western Visayas','Visayas'),
 ('R7','R7','Central Visayas','Visayas'),
 ('R8','R8','Eastern Visayas','Visayas'),
 ('R9','R9','Zamboanga Peninsula','Mindanao'),
 ('R10','R10','Northern Mindanao','Mindanao'),
 ('R11','R11','Davao Region','Mindanao'),
 ('R12','R12','SOCCSKSARGEN','Mindanao'),
 ('R13','R13','Caraga','Mindanao'),
 ('BARMM','BARMM','Bangsamoro Autonomous Region in Muslim Mindanao','Mindanao');