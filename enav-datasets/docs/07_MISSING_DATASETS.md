# Missing ENav Transportation Datasets

ENav currently has NO verified transit route/schedule/fare records. The following are missing and must be sourced with permission:

## Urban (NCR)
- Traditional/modern/e-jeepney route geometries and stop sequences (verified).
- City bus routes (all operators).
- P2P bus routes (current; the sakayph/p2p-gtfs feed is from 2016).
- UV Express routes.
- Minibus/Filcab routes.
- Tricycle routes where standardized.
- MRT/LRT current timetables and fares (official).
- PNR currently operating services (Metro South Commuter; note PNR suspended some services — must verify current status).

## Intercity / provincial
- Provincial bus routes, terminals, schedules, fares (nationwide).
- City-to-city routes.

## Maritime
- Passenger ferry routes, ports, schedules, fares (nationwide).
- RORO routes, ports, schedules, vehicle transport availability.
- Operator list (current).

## Air
- Airport bus/shuttle routes and pickup points.
- Airport terminal connections.

## Walking transfers
- Verified pedestrian connections between stations/terminals (not inferred from proximity).

## Real-time
- GTFS-RT feeds (none confirmed usable).

## Geographic gaps
- Stop coordinates for many rural/intercity services.
- Port/terminal coordinates.

## Rule
A region/mode with no verified data is marked incomplete (verification_status = UNVERIFIED or no rows). Never fabricate.