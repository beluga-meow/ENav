# Android Setup (ENav)

ENav targets Android via Capacitor. The web app in `dist/` is wrapped into an Android project.

## Prerequisites
- Node.js (matching `package.json` engines) and npm.
- Java JDK 17+.
- Android Studio (latest stable) with Android SDK (API 34+ recommended) and build tools.
- An Android device or emulator.

## One-time setup
Android platform files are **not** committed (they are generated). Add them locally:

```bash
npm install
npm run build
npx cap add android
```

This creates an `android/` directory. It is gitignored by default; do not commit generated SDK paths.

## Sync web assets
After any web build, copy the latest bundle into the Android project:

```bash
npm run build
npx cap sync android
```

## Run on device/emulator
```bash
npx cap open android   # opens Android Studio
```
Then build/run from Android Studio, or:
```bash
npx cap run android
```

## Permissions
`capacitor.config.ts` declares the Geolocation plugin permission (`location`). On first launch Android prompts for location permission; grant it for GPS features. Background location (Phase 3+) requires additional manifest entries and runtime permission handling.

## Storage
- Android uses native storage (SQLite via Capacitor community plugin) in later phases.
- Phase 1 uses IndexedDB (Dexie) inside the WebView, which is sufficient for saved places/regions on Android too.

## Notes / limitations
- Adding the Android platform requires the Android SDK, which is not available in the cloud build environment; run these steps on a developer machine.
- Capacitor plugin versions are pinned in `package.json`; keep them in sync with `npx cap sync`.
- Do not store secrets in the Android project; backend keys live in Cloudflare Workers (Phase 7).
- Routing engine and offline map packages are not yet integrated (Phases 2-3).
