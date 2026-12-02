import type { Stop, DataStatus } from "./types";

export interface StopSearchResult {
  status: DataStatus;
  stops: Stop[];
}

export function searchStops(_query: string, _regionId?: string): StopSearchResult {
  // No dataset downloaded by default.
  return { status: "no_dataset_downloaded", stops: [] };
}

export function nearestStops(_lat: number, _lon: number, _k = 5): StopSearchResult {
  return { status: "no_dataset_downloaded", stops: [] };
}