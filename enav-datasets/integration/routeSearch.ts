import type { Route, DataStatus } from "./types";

export interface RouteSearchResult {
  status: DataStatus;
  routes: Route[];
}

export function searchRoutes(_query: string, _regionId?: string): RouteSearchResult {
  return { status: "no_dataset_downloaded", routes: [] };
}

export function routesForStop(_stopId: string): RouteSearchResult {
  return { status: "no_dataset_downloaded", routes: [] };
}