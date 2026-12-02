# Feature Comparison — pamasahe.com vs sakay.ph

## pamasahe.com

- Scope: inter-island / intercity ferry & long-distance bus routes across the Philippines.
- Features: route search by origin/destination, schedules, travel duration, fares, operator pages, cancellations/resumptions news, destinations, booking links, AI assistant ("Pamela").
- Coverage: 800+ routes; operators; ports/terminals; ferry (RORO/fastcraft) + provincial bus.
- Data: proprietary web product; no public API found.
- Strengths: nationwide intercity/maritime coverage; fare transparency; disruption updates.
- Limitations: no offline support; web-only; no multimodal urban commuting; no GTFS; no verified API.

## sakay.ph

- Scope: Metro Manila public transit directions (jeepney, bus, train, UV Express, P2P, ferry, Pasig River Ferry).
- Features: multimodal route search, step-by-step directions, fare estimates, live vehicle tracking (partner routes), route explorer (explore.sakay.ph), offline map download (app), halfway/meetup feature.
- Coverage: Metro Manila (jeepney/bus/train/UV Express/P2P/ferry); expanded feeds historically included inter-city buses and Cebu/Davao jeepneys.
- Data: GTFS feed (restricted DOTC license) + fare matrices; backend routing via OpenTripPlanner.
- Strengths: multimodal commuting; GTFS structure; offline maps in app; fare calc.
- Limitations: Metro Manila focus; GTFS data is restricted; not a downloadable offline database for third parties; live tracking depends on operator partnerships.

## ENav positioning

ENav aims to combine both: nationwide coverage (like pamasahe's intercity/maritime scope) + multimodal commuting (like sakay.ph) + offline-first (neither fully offers as an open, offline-capable third-party dataset). ENav must do this with verified, legally reusable data — hence the restrictions above.

## What ENav can learn (no copying)

- UI: step-by-step transit directions; route explorer; offline map download UX; fare display; disruption advisories.
- Data model: GTFS-aligned stops/routes/trips/stop_times; fare matrices; transfer connections; service alerts.
- Coverage gaps to fill: nationwide (not just NCR); inter-island ferries; provincial buses; verified fares; walking transfers.