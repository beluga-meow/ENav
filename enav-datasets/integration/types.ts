// ENav transportation dataset types (offline)
export type VerificationLevel =
  | "OFFICIAL_VERIFIED"
  | "SOURCE_VERIFIED"
  | "COMMUNITY_VERIFIED"
  | "UNVERIFIED"
  | "HISTORICAL"
  | "ESTIMATED"
  | "OUTDATED";

export interface Region {
  regionId: string;
  regionCode: string;
  regionName: string;
  islandGroup?: string;
}

export interface Stop {
  stopId: string;
  stopName: string;
  stopLat: number;
  stopLon: number;
  regionId?: string;
  verificationStatus: VerificationLevel;
}

export interface Route {
  routeId: string;
  agencyId?: string;
  routeShortName?: string;
  routeLongName?: string;
  routeType?: number;
  modeId?: string;
  regionId?: string;
  verificationStatus: VerificationLevel;
  isActive: boolean;
}

export interface Trip {
  tripId: string;
  routeId: string;
  serviceId?: string;
  tripHeadsign?: string;
  shapeId?: string;
  verificationStatus: VerificationLevel;
}

export interface StopTime {
  tripId: string;
  stopId: string;
  stopSequence: number;
  arrivalTime?: string;
  departureTime?: string;
}

export interface FareRecord {
  fareRecordId: string;
  modeId?: string;
  routeId?: string;
  fareType: string;
  amount: number;
  currency: string;
  effectiveDate?: string;
  verificationStatus: VerificationLevel;
  sourceId?: string;
  lastVerifiedDate?: string;
}

export interface Transfer {
  fromStopId: string;
  toStopId: string;
  transferType: number;
  walkingDistanceM?: number;
  walkingDurationS?: number;
  transferKind?: string;
  verificationStatus: VerificationLevel;
}

export interface DataSource {
  sourceId: string;
  sourceName: string;
  sourceUrl?: string;
  licenseId?: string;
  accessDate?: string;
}

export interface PackageManifest {
  packageId: string;
  regionId: string;
  packageVersion: string;
  generatedAt: string;
  dataSources: string[];
  licenses: string[];
  supportedTransportModes: string[];
  geographicBounds: { minLat: number; minLon: number; maxLat: number; maxLon: number };
  recordCounts: Record<string, number>;
  fileSizes: Record<string, number>;
  checksums: Record<string, string>;
  minimumAppVersion: string;
  knownLimitations: string;
}

export type DataStatus =
  | "ok"
  | "no_dataset_downloaded"
  | "no_service_available"
  | "no_matching_route"
  | "dataset_outdated"
  | "schedule_unavailable"
  | "fare_unknown";