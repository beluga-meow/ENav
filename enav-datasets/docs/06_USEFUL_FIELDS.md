# Useful Data Fields (ENav transportation)

## From GTFS (standard)
agency: agency_id, agency_name, agency_url, agency_timezone, agency_lang, agency_phone, agency_fare_url
routes: route_id, agency_id, route_short_name, route_long_name, route_desc, route_type, route_url, route_color, route_text_color
trips: trip_id, route_id, service_id, trip_headsign, trip_short_name, direction_id, block_id, shape_id, wheelchair_accessible, bikes_allowed
stops: stop_id, stop_code, stop_name, stop_desc, stop_lat, stop_lon, zone_id, stop_url, location_type, parent_station, wheelchair_boarding
stop_times: trip_id, stop_id, stop_sequence, arrival_time, departure_time, stop_headsign, pickup_type, drop_off_type, shape_dist_traveled, timepoint
calendar: service_id, monday..sunday, start_date, end_date
calendar_dates: service_id, date, exception_type
frequencies: trip_id, start_time, end_time, headway_secs, exact_times
shapes: shape_id, shape_pt_lat, shape_pt_lon, shape_pt_sequence, shape_dist_traveled
transfers: from_stop_id, to_stop_id, transfer_type, min_transfer_time
pathways: pathway_id, from_stop_id, to_stop_id, pathway_mode, is_bidirectional, length, traversal_time, stair_count, max_slope, min_width, signposted_as
levels: level_id, level_index, level_name
fare_attributes: fare_id, price, currency_type, payment_method, transfers, agency_id, transfer_duration
fare_rules: fare_id, route_id, origin_id, destination_id, contains_id
feed_info: feed_publisher_name, feed_publisher_url, feed_lang, feed_start_date, feed_end_date, feed_version

## ENav extensions
regions, provinces, cities, municipalities, barangays (geography)
operators (operator_id, name, type, contact, website, verification_status)
transport_modes (mode_id, name, category)
terminals (terminal_id, name, type, city, region, lat/lon, address, verification_status)
ports (port_id, name, type, city, region, lat/lon, address, verification_status)
airports (airport_id, name, iata, icao, city, region, lat/lon, verification_status)
route_variants (variant_id, route_id, name, direction, shape_id, service_id)
fare_records (mode, route, operator, fare_type, amount, currency, effective/expiry, verification, source, last_verified)
service_alerts (alert_id, route, stop, type, header, description, start/end, source, verification)
transfers (extended with walking_distance_m, walking_duration_s, transfer_kind, verification_status)
data_sources, source_licenses, verification_records, dataset_versions, package_manifests (provenance)

## Verification levels
OFFICIAL_VERIFIED, SOURCE_VERIFIED, COMMUNITY_VERIFIED, UNVERIFIED, HISTORICAL, ESTIMATED, OUTDATED.