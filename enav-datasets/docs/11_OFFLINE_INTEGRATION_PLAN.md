# Offline Integration Plan

## Package layout

```
enav-datasets/
├── philippines/
│   ├── metro-manila/
│   ├── luzon/
│   ├── visayas/
│   └── mindanao/
├── global/
├── sources/
├── licenses/
├── manifests/
├── schemas/
├── tools/
├── validators/
├── scripts/
├── reports/
└── README.md
```

Each regional package contains only data required for supported features. Transit data is packaged separately from map tiles and road routing graphs: downloading transit data alone does not provide road navigation.

## Package manifest fields
package_id, region_id, package_version, generated_at, data_sources, licenses, supported_transport_modes, geographic_bounds, record_counts, file_sizes, checksums, minimum_app_version, known_limitations.

## Download manager requirements (app side)
Download, pause, resume, update, delete, integrity verification, version migration, interrupted download recovery. Implemented later in ENav app (not in this workspace).

## Integration modules (this workspace: integration/)
Typed TypeScript modules: datasetLoader (incl. freshness check), stopSearch, routeSearch, fareCalc, scheduleLookup, transferSearch, journeyPlanner, packageManager. These are NOT yet wired into the ENav app; they are provided for integration. They honestly report "no dataset downloaded", "no service available", "dataset outdated", etc.

## Verification status in app
The app must distinguish: no service available / no dataset downloaded / no matching route / dataset outdated / schedule unavailable / fare unknown. Never show fabricated results.