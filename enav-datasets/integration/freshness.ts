import type { PackageManifest } from "./types";

export function checkFreshness(manifest: PackageManifest | null): "fresh" | "outdated" | "missing" {
  if (!manifest) return "missing";
  const gen = new Date(manifest.generatedAt).getTime();
  const now = Date.now();
  if (Number.isNaN(gen)) return "outdated";
  return now - gen > 90 * 24 * 60 * 60 * 1000 ? "outdated" : "fresh";
}