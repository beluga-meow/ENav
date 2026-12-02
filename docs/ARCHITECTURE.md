# ENav — Technical Architecture

## 1. Product identity
- Name: ENav (Everyone's Navigation)
- Tagline: Navigate Anywhere. Go Everywhere.
- Category: Navigation and mobility platform
- Initial market: Philippines; initial test region Metro Manila; expandable nationwide/international.
- Platforms: Android (Capacitor), installable PWA, shared core logic.

Philosophy: offline-first, accurate, easy, Philippine-optimized, efficient battery/data, modular, scalable, no mandatory account for basic navigation, clear distinction between verified/estimate/unavailable.

## 2. Technology stack

### Frontend
- React 18 + TypeScript + Vite
- Modern CSS (design tokens, light/dark)
- Reusable component architecture
- Mobile-first responsive

### Android
- Capacitor
- Native GPS/location, background location with permissions
- Native storage
- Notifications where appropriate

### Maps
- MapLibre GL + OpenStreetMap
- Offline map packages (PMTiles/MBTiles where appropriate)
- Proper attribution/licensing

### Routing
- Evaluate GraphHopper, Valhalla, OSRM. Offline route calculation requires a routing graph separate from map tiles. Decision: use a precomputed routing graph packaged per region; engine runs client-side (WASM) where feasible, else server-assisted. (Risk: heavy. See risks.)

### Local storage
- SQLite on Android (via Capacitor community plugin) — Phase 3+
- IndexedDB on PWA (Dexie) — Phase 1
- Versioned offline datasets

### Backend
- Cloudflare Workers (APIs)
- Cloudflare R2 (downloadable packages)
- Optional accounts/sync

Core navigation works when backend unavailable.

## 3. Navigation modes
Walking, Cycling, Motorcycle (distinct profile), Car, Public Transport (jeepney/bus/MRT/LRT/UV Express multimodal), Delivery (multi-stop), Fitness (walk/run/cycle).

## 4. Map & explore
MapLibre map, search, nearby, zoom, compass, layers, route display, alternatives, saved locations, offline coverage indicators. Explore categories.

## 5. Offline-first system
Downloadable region contains: map data, road network, routing graph, place/address search index, transit stops/routes, timetable snapshots, instructions, metadata/version.
Capabilities after download: view maps, GPS, search, route calculate all profiles, turn-by-turn, reroute, saved places, transit planning, delivery, fitness.
Download manager: region selection, progress, size, storage, pause/resume, recovery, version check, update/delete, integrity, storage mgmt.
Map package != routing graph.

PWA: request persistent storage, detect insufficient, warn, verify availability, explain Android superiority. Don't promise parity untested.

## 6. UI/UX
Clean minimal, Google Maps-inspired usability, original ENav branding, one-handed, mobile-first, light/dark auto+manual. Bottom nav: Map, Explore, Trips, Fitness, Profile.

## 7. Backend & API
Workers + R2. APIs: health, region catalog, package manifests, download metadata, version check, optional place search, optional sync, optional trips sync. Not SPOF for offline nav.
Security: validate inputs, rate limits, protect PII, no secrets in frontend, CORS, minimal location history, private delivery addresses, privacy controls. No prod changes without approval.

## 8. Database schema (local-first)
Tables: users (optional), savedPlaces, downloadedRegions, mapPackageVersions, routingProfiles, transitAgencies, transitRoutes, transitStops, transitSchedules, deliveryTrips, deliveryDestinations, fitnessActivities, navigationHistory, userPreferences.

## 9. Performance & reliability
Fast startup, smooth maps, efficient GPS, battery, storage, background nav, stable offline, recovery, graceful missing data, clear errors, no fake loading, no dead buttons. Lazy loading.

## 10. Testing
Unit: route calc, distance, ETA, stop optimization, transit transfers, package validation, DB ops, fitness stats.
Integration: GPS/map, map/routing, transit planner, delivery planner, download manager, backend APIs, storage.
Offline (airplane mode): launch, map render, search, route calc, turn-by-turn, reroute, transit, delivery, fitness, saved places/history.
Android: permissions, background nav, screen lock, battery, interrupted downloads, restart, storage limits.
PWA: install, SW updates, offline launch, persistent storage, storage limits, download recovery.

## 11. Roadmap phases
Phase 1 Foundation (this repo state)
Phase 2 Maps & GPS
Phase 3 Road navigation
Phase 4 Public transport
Phase 5 Delivery
Phase 6 Fitness
Phase 7 Backend & sync
Phase 8 QA & release

## 12. Repository structure
```
enav/
├── apps/        # web (Vite) + android (Capacitor)
├── packages/    # core, ui, maps, location, routing, transit, delivery, optimization, fitness, offline, downloads, places, database, notifications, sync
├── backend/worker
├── map-data/    # regions, road-graphs, transit, manifests
├── tests/       # unit, integration, offline, routing, transit, delivery
├── docs/
├── package.json
└── README.md
```
Current implementation collapses to a single Vite app at root for Phase 1 simplicity; modules live under src/. Monorepo split planned Phase 2+.

## 13. Strict rules
(real functionality, no fake data, no invented transit, no claim offline routing until tested, no secret exposure, inspect before overwrite, document, tests, honest status).

## 14. Capability comparison Android vs PWA
| Capability | Android | PWA |
|---|---|---|
| Offline storage reliability | High (SQLite) | Medium (IndexedDB, evictable) |
| Background location | Yes (with permission) | Limited |
| Background nav | Yes | No (tab must stay open) |
| Push notifications | Yes | Limited |
| Install | APK | Add to home screen |
| File system | Native | Origin private FS (limited) |
| Storage quotas | Large | Browser-dependent |
| Persistent storage request | N/A | navigator.storage.persist() |

## 15. Main technical risks & mitigations
1. Offline routing engine weight & performance → evaluate GraphHopper/Valhalla/OSRM WASM; consider server-assisted for heavy; cache graphs.
2. Philippine transit data gaps (jeepney/UV Express unstandardized) → curated local datasets, versioned, marked unverified; never invent.
3. PWA storage eviction → persistent storage request, warnings, Android recommendation.
4. Map tile licensing/attribution → OSM attribution, respect policies.
5. Battery → adaptive GPS frequency, background throttling.
6. Capacitor plugin maturity → pin versions, test.
7. Data freshness → versioned packages, update checks.

## 16. Phase 1 implementation plan
- [x] Repo init (Vite React TS)
- [x] PWA config + service worker
- [x] Capacitor config
- [x] Design tokens + global styles (light/dark)
- [x] App shell + bottom nav + routing
- [x] Screens: Map, Explore, Trips, Fitness, Profile (placeholders where features later)
- [x] Local DB (Dexie) schema skeleton
- [x] Online/offline status hook
- [x] Theme toggle
- [x] Unit tests (Vitest) — DB ops + online-status hook (see tests/)
- [ ] Capacitor Android platform add (requires SDK) — see docs/ANDROID_SETUP.md
Statuses: COMPLETE/PARTIAL/BLOCKED/NOT STARTED.

## 17. Development report (Phase 1)
- Completed: foundation scaffold, PWA, design system, nav shell, DB skeleton, settings.
- Partial: screens are placeholders for later phases.
- Blocked: Android platform (SDK not in env), routing engine (Phase 3).
- Not started: maps, routing, transit, delivery, fitness tracking, backend.
- Build: tsc -b passes; vite build passes.
- Tests: Vitest — db.test.ts (saved places, regions, preferences), online-status.test.tsx (hook).
- Next: Phase 2 maps & GPS; Android platform add on dev machine (docs/ANDROID_SETUP.md).

## 18. Phase 2 implementation plan (Maps & GPS)
- [x] MapLibre GL map rendering OSM raster tiles with attribution
- [x] Service worker caches OSM tiles (CacheFirst) for offline rendering
- [x] GPS tracking with user location marker (watchPosition)
- [x] Destination search via Nominatim (online), graceful offline message
- [x] Offline badge on map
- [x] Map package manager UI (list/remove downloaded regions, size totals, download placeholder)
- [ ] PMTiles/MBTiles offline map packages (Phase 2+)
- [ ] Capacitor Android platform add (requires SDK) — see docs/ANDROID_SETUP.md

## 19. Development report (Phase 2)
- Completed: MapLibre map, OSM tiles, GPS marker, Nominatim search, offline badge, map package manager.
- Partial: destination search is online-only; offline map packages not yet downloadable (backend Phase 7).
- Blocked: Android platform (SDK not in env).
- Not started: routing, transit, delivery, fitness tracking, backend.
- Build: tsc -b passes; vite build passes (bundle larger due to MapLibre).
- Tests: Vitest — db.test.ts, online-status.test.tsx (9 tests).
- Next: Phase 3 road navigation; evaluate routing engines.

## 20. Phase 3 implementation plan (Road navigation)
- [x] Evaluate routing engines: OSRM public demo API chosen for online routing (no key, CORS-friendly); GraphHopper/Valhalla deferred (require keys/self-host).
- [x] Add routing client (`src/lib/routing.ts`): fetchRoute (driving/walking/cycling), distance/duration formatting, turn-by-turn step formatting.
- [x] MapView: route polyline layer (GeoJSON), setRoute/clearRoute/fitRoute imperative methods.
- [x] Map readiness: use `style.load` (style ready) instead of `load` (waits for tiles), which never fires in restricted/offline tile environments; removed synchronous workaround.
- [x] MapScreen: profile selector (car/walk/bike), Directions button, clear route, distance/duration summary, collapsible turn-by-turn steps.
- [x] Origin fallback: uses GPS when available, otherwise current map center (works on desktop/no permission).
- [x] Honest offline handling: routing requires internet; offline message shown.
- [ ] Offline routing graph + client-side engine (Phase 3+; requires packaged road graph + WASM engine).
- [ ] Rerouting on deviation; voice guidance; lane guidance (later).
- [ ] Capacitor Android platform add (requires SDK) — see docs/ANDROID_SETUP.md.

## 21. Development report (Phase 3)
- Completed: OSRM online routing integrated; route drawn on map; distance/duration; turn-by-turn steps; profile selector; offline honest message.
- Partial: routing is online-only (OSRM public demo); not production-grade (fair-use limits); no offline routing yet.
- Blocked: Android platform (SDK not in env); offline routing graph (Phase 7 backend + packaging).
- Not started: transit, delivery, fitness tracking, backend.
- Build: tsc -b passes; vite build passes.
- Tests: Vitest — db.test.ts, online-status.test.tsx (9 tests).
- Next: Phase 4 public transport (no invented data; requires verified datasets).

## 23. Phase 4–8 implementation (client-side)
- Fare engine (`src/lib/fare.ts`): published minimum fare estimates for jeepney, bus, MRT/LRT, tricycle, taxi, ride-hail; labeled estimates.
- FareScreen: fare calculator + honest "no verified schedules yet" state.
- DeliverScreen: local-first multi-stop errand/delivery planner (Dexie `deliveries`).
- FitnessScreen v2: GPS workout tracking (distance, duration, pace), saved to Dexie `activities`.
- App nav restructured to 5 tabs (Map, Places, Fare, Deliver, Fitness); Profile via header; language toggle (en/fil).
- Dexie v3 migration adds `activities` and `deliveries` tables.
- Blocked: offline routing (needs road graph + WASM engine + backend), offline map downloads (backend), Android release (SDK not in env).

## 22. Hazard reporting & weather (community safety)
- Local-first hazard reports (pothole, flood/baha, landslide, fallen tree, traffic, other) stored in Dexie v2 (`hazardReports`), unverified community data, never presented as official.
- Hazard markers on map; report form captures type + description + location (GPS or map center).
- Weather widget via Open-Meteo (free, no key): current conditions + rain probability; labeled as forecast (not 100% accurate) with link to PAGASA for official warnings.
- Location stays on-device; no upload without consent.
- Tests: tests/hazards.test.ts (5 tests).
