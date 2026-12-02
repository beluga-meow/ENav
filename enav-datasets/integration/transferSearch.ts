import type { Transfer, DataStatus } from "./types";

export interface TransferResult {
  status: DataStatus;
  transfers: Transfer[];
}

export function findTransfers(_fromStopId: string, _toStopId?: string): TransferResult {
  // Transfers are only those verified/imported; never inferred from proximity.
  return { status: "no_dataset_downloaded", transfers: [] };
}