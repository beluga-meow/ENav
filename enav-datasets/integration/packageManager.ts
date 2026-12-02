import type { PackageManifest, DataStatus } from "./types";

export interface PackageStatus {
  status: DataStatus;
  installed: PackageManifest[];
}

export function listInstalledPackages(): PackageStatus {
  return { status: "no_dataset_downloaded", installed: [] };
}
