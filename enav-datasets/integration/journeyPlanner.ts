import type { DataStatus } from "./types";

export interface JourneyLeg {
  mode: string;
  fromStopId: string;
  toStopId: string;
  routeId?: string;
  durationSec?: number;
  distanceM?: number;
}

export interface JourneyResult {
  status: DataStatus;
  legs: JourneyLeg[];
  totalDurationSec?: number;
  totalDistanceM?: number;
}

export function planJourney(_originLat: number, _originLon: number, _destLat: number, _destLon: number): JourneyResult {
  return { status: "no_dataset_downloaded", legs: [] };
}