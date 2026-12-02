import type { PackageManifest, DataStatus } from "./types";

export interface PackageStatus {
  status: DataStatus;
  installed: PackageManifest[];
}

export function listInstalledPackages(): PackageStatus {
  return { status: "no_dataset_downloaded", installed: [] };
}

export function verifyPackageIntegrity(_manifest: PackageManifest, _files: Record<string, string>): boolean {
  // Real implementation checks checksums; placeholder.
  return false;
}