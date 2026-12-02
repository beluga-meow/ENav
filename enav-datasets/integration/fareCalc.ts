import type { FareRecord, DataStatus } from "./types";

export interface FareResult {
  status: DataStatus;
  amount: number | null;
  currency: string;
  verificationStatus?: string;
}

export function calculateFare(_modeId: string, _routeId?: string): FareResult {
  // No verified fare records bundled yet.
  return { status: "fare_unknown", amount: null, currency: "PHP" };
}

export function listFaresForRoute(_routeId: string): FareRecord[] {
  return [];
}