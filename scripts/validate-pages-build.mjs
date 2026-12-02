/**
 * Validates the Vite production build for GitHub Pages project hosting.
 * Run after `npm run build`: node scripts/validate-pages-build.mjs
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE = '/ENav/'
const dist = resolve(process.cwd(), 'dist')
const errors = []

function requireFile(relativePath) {
  if (!existsSync(resolve(dist, relativePath))) {
    errors.push(`missing: dist/${relativePath}`)
  }
}

function read(relativePath) {
  return readFileSync(resolve(dist, relativePath), 'utf8')
}

// 1. Entry points and PWA assets exist.
for (const file of [
  'index.html',
  '404.html',
  'manifest.webmanifest',
  'sw.js',
  'registerSW.js',
  'favicon.svg',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'apple-touch-icon.png',
  'robots.txt',
]) {
  requireFile(file)
}

if (errors.length === 0) {
  const indexHtml = read('index.html')
  const fallbackHtml = read('404.html')

  // 2. The build must not ship the raw dev entry or root-relative URLs.
  if (indexHtml.includes('/src/main.tsx')) {
    errors.push('index.html still references /src/main.tsx')
  }

  for (const match of indexHtml.matchAll(/\b(?:src|href)="(\/[^"]*)"/g)) {
    const url = match[1]
    if (!url.startsWith(BASE)) {
      errors.push(`root-relative URL not under ${BASE}: ${url}`)
    }
  }

  // 3. Referenced JS/CSS assets must be emitted.
  const assetRefs = [...indexHtml.matchAll(/\b(?:src|href)="\/ENav\/assets\/([^"]+)"/g)].map(
    (m) => m[1],
  )
  if (assetRefs.length === 0) {
    errors.push('index.html references no built /ENav/assets/ files')
  }
  for (const asset of assetRefs) {
    requireFile(`assets/${asset}`)
  }

  // 4. Manifest scope, start URL and icons must be correct and resolvable.
  let manifest
  try {
    manifest = JSON.parse(read('manifest.webmanifest'))
  } catch (error) {
    errors.push(`manifest.webmanifest is not valid JSON: ${error.message}`)
  }

  if (manifest) {
    if (manifest.scope !== BASE) {
      errors.push(`manifest scope is ${JSON.stringify(manifest.scope)}, expected ${BASE}`)
    }
    if (manifest.start_url !== BASE) {
      errors.push(`manifest start_url is ${JSON.stringify(manifest.start_url)}, expected ${BASE}`)
    }
    for (const icon of manifest.icons ?? []) {
      // Icon srcs are relative to the manifest URL (/ENav/manifest.webmanifest).
      if (!existsSync(resolve(dist, icon.src))) {
        errors.push(`manifest icon missing: dist/${icon.src}`)
      }
    }
  }

  // 5. SPA fallback must be a copy of the built entry.
  if (indexHtml !== fallbackHtml) {
    errors.push('404.html is not an identical copy of index.html')
  }

  // 6. Service worker must be registered under /ENav/ and precache the app shell.
  // Workbox precache URLs are relative to the service worker scope (/ENav/).
  const sw = read('sw.js')
  if (!sw.includes('url:"index.html"')) {
    errors.push('sw.js does not precache index.html')
  }
  const registerSW = read('registerSW.js')
  if (!registerSW.includes(`scope: '${BASE}'`)) {
    errors.push(`registerSW.js does not register the service worker with scope ${BASE}`)
  }

  // 7. At least one hashed JS and CSS bundle must exist.
  const assets = existsSync(resolve(dist, 'assets')) ? readdirSync(resolve(dist, 'assets')) : []
  if (!assets.some((name) => name.endsWith('.js'))) errors.push('no JS bundle in dist/assets')
  if (!assets.some((name) => name.endsWith('.css'))) errors.push('no CSS bundle in dist/assets')
}

if (errors.length > 0) {
  console.error('GitHub Pages build validation failed:')
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

console.log('GitHub Pages build validation passed.')
