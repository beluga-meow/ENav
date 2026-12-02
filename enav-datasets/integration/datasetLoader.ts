// Dataset loading for ENav (offline-first). Returns honest status when no data.
import type { PackageManifest, DataStatus } from "./types";

export interface LoadedDataset {
  manifest: PackageManifest | null;
  status: DataStatus;
  counts: Record<string, number>;
}

export function loadDataset(_regionId: string): LoadedDataset {
  // Placeholder: real implementation reads from device storage (SQLite/IndexedDB).
  // No dataset is bundled by default.
  return { manifest: null, status: "no_dataset_downloaded", counts: {} };
}

export function isDatasetOutdated(manifest: PackageManifest | null, nowIso: string): boolean {
  if (!manifest) return true;
  // Simple staleness: older than 90 days.
  const gen = new Date(manifest.generatedAt).getTime();
  const now = new Date(nowIso).getTime();
  return now - gen > 90 * 24 * 60 * 60 * 1000;
}