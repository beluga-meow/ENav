import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import type { MapViewHandle } from '../components/MapView'
import { fetchRoute, formatDistance, formatDuration, type RouteProfile, type RouteResult } from '../lib/routing'
import { type HazardType } from '../lib/db'
import { HAZARD_TYPES, hazardMeta, addHazardReport, listHazardReports, fetchWeather, weatherCodeLabel, haversineKm, type WeatherSnapshot } from '../lib/hazards'

const MapView = lazy(() => import('../components/MapView'))

export default function MapScreen() {
  const online = useOnlineStatus()
  const mapRef = useRef<MapViewHandle>(null)
  const [mapReady, setMapReady] = useState(false)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [notice, setNotice] = useState<string | null>(
    navigator.geolocation ? null : 'Geolocation is not supported by this device.',
  )
  const [userLocation, setUserLocationState] = useState<{ lat: number; lng: number } | null>(null)
  const [originCenter, setOriginCenter] = useState<{ lat: number; lng: number } | null>(null)
  const [destination, setDestination] = useState<{ lat: number; lng: number; label: string } | null>(null)
  const [profile, setProfile] = useState<RouteProfile>('driving')
  const [routing, setRouting] = useState(false)
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null)
  const [routeError, setRouteError] = useState<string | null>(null)
  const [showSteps, setShowSteps] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [reportType, setReportType] = useState<HazardType>('pothole')
  const [reportDesc, setReportDesc] = useState('')
  const [reporting, setReporting] = useState(false)
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null)
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState<string | null>(null)
  const weatherLastAttemptRef = useRef(0)
  const weatherLastSuccessRef = useRef(0)
  const weatherBackoffRef = useRef(60_000)
  const weatherLastLocRef = useRef<{ lat: number; lng: number } | null>(null)

  // GPS tracking once map is ready
  useEffect(() => {
    if (!mapReady) return
    if (!navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (p) => {
        mapRef.current?.setUserLocation(p.coords.latitude, p.coords.longitude)
        setUserLocationState({ lat: p.coords.latitude, lng: p.coords.longitude })
      },
      (err) => setNotice(`GPS: ${err.message}`),
      { enableHighAccuracy: true, maximumAge: 5000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [mapReady])

  // Load hazard reports and sync markers
  async function refreshHazards() {
    const list = await listHazardReports()
    mapRef.current?.setHazardMarkers(
      list.map((h) => ({
        id: h.id as number,
        lat: h.lat,
        lng: h.lng,
        type: h.type,
        color: hazardMeta(h.type).color,
        emoji: hazardMeta(h.type).emoji,
      })),
    )
  }

  useEffect(() => {
    refreshHazards()
  }, [])

  useEffect(() => {
    if (!mapReady) return
    refreshHazards()
  }, [mapReady])

  // Weather (online only), throttled to avoid spamming the free API.
  useEffect(() => {
    if (!online) return
    const c = userLocation ?? mapRef.current?.getCenter()
    if (!c) return
    const now = Date.now()
    const lastLoc = weatherLastLocRef.current
    const significantMove =
      !lastLoc ||
      haversineKm(lastLoc.lat, lastLoc.lng, c.lat, c.lng) > 1
    const stale = now - weatherLastSuccessRef.current > 5 * 60 * 1000
    const backoffElapsed = now - weatherLastAttemptRef.current >= weatherBackoffRef.current
    if (!significantMove && !stale && !backoffElapsed) return
    weatherLastAttemptRef.current = now
    let cancelled = false
    setWeatherLoading(true)
    setWeatherError(null)
    fetchWeather(c.lat, c.lng)
      .then((w) => {
        if (!cancelled) {
          setWeather(w)
          weatherLastSuccessRef.current = Date.now()
          weatherLastLocRef.current = { lat: c.lat, lng: c.lng }
          weatherBackoffRef.current = 60_000
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWeatherError('Weather unavailable.')
          weatherBackoffRef.current = Math.min(weatherBackoffRef.current * 2, 600_000)
        }
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [online, mapReady, userLocation])

  async function search() {
    if (!mapReady) return
    if (!online) {
      setNotice('Destination search requires an internet connection.')
      return
    }
    if (!query.trim()) return
    setSearching(true)
    setNotice(null)
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1`
      const res = await fetch(url)
      if (!res.ok) throw new Error('search failed')
      const data = await res.json()
      const feature = data?.features?.[0]
      if (!feature) {
        setNotice('No results found.')
        return
      }
      const [lng, lat] = feature.geometry.coordinates
      const name = feature.properties?.name || query
      const city = feature.properties?.city
      const label = city ? `${name}, ${city}` : name
      // Capture origin (map center) before flying to destination.
      if (!userLocation) {
        const c = mapRef.current?.getCenter()
        if (c) setOriginCenter({ lat: c.lat, lng: c.lng })
      }
      mapRef.current?.flyTo(lng, lat, 15)
      mapRef.current?.setDestination(lat, lng, label)
      setDestination({ lat, lng, label })
      setRouteResult(null)
      mapRef.current?.clearRoute()
    } catch {
      setNotice('Search failed. Check your connection.')
    } finally {
      setSearching(false)
    }
  }

  async function getDirections() {
    setRouteError(null)
    if (!online) {
      setRouteError('Routing requires an internet connection.')
      return
    }
    const origin = userLocation ?? originCenter ?? mapRef.current?.getCenter() ?? null
    if (!origin) {
      setRouteError('Map not ready yet.')
      return
    }
    if (!destination) {
      setRouteError('Search for a destination first.')
      return
    }
    setRouting(true)
    try {
      const r = await fetchRoute(origin, destination, profile)
      setRouteResult(r)
      setShowSteps(false)
      mapRef.current?.setRoute(r.coordinates)
      mapRef.current?.fitRoute(r.coordinates)
    } catch {
      setRouteError('Could not calculate route. Try again.')
    } finally {
      setRouting(false)
    }
  }

  function clearRoute() {
    setRouteResult(null)
    setRouteError(null)
    mapRef.current?.clearRoute()
  }

  async function submitReport() {
    setReporting(true)
    try {
      const origin = userLocation ?? mapRef.current?.getCenter()
      if (!origin) {
        setRouteError('Map not ready.')
        return
      }
      await addHazardReport({
        type: reportType,
        description: reportDesc.trim(),
        lat: origin.lat,
        lng: origin.lng,
      })
      setReportDesc('')
      setShowReport(false)
      await refreshHazards()
    } finally {
      setReporting(false)
    }
  }

  return (
    <div style={{ position: 'relative', height: '100%', minHeight: 320 }}>
      <div style={{ position: 'absolute', top: 8, left: 8, right: 8, zIndex: 10, display: 'flex', gap: 8 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search destination"
          style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
          onKeyDown={(e) => { if (e.key === 'Enter') search() }}
        />
        <button className="btn primary" onClick={search} disabled={searching || !mapReady}>
          {searching ? '…' : 'Go'}
        </button>
      </div>
      <div style={{ position: 'absolute', top: 56, right: 8, zIndex: 9, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
        <span className="offline-badge">{online ? 'Online' : 'Offline'}</span>
        {weather && (
          <span className="offline-badge" title="Forecast from Open-Meteo, updated periodically. Not a guarantee — check PAGASA for official warnings.">
            {weatherCodeLabel(weather.weatherCode)} {weather.temperatureC !== null ? `${Math.round(weather.temperatureC)}°C` : ''}
            {weather.rainProbabilityPct !== null ? ` · ${weather.rainProbabilityPct}% chance of rain` : ''}
          </span>
        )}
        {weatherLoading && <span className="offline-badge">Loading weather…</span>}
        {weatherError && <span className="offline-badge">{weatherError}</span>}
        <a href="https://www.pagasa.dost.gov.ph/" target="_blank" rel="noopener noreferrer" className="offline-badge" style={{ textDecoration: 'none' }}>
          PAGASA warnings ↗
        </a>
      </div>
      <div style={{ position: 'absolute', top: 56, left: 8, zIndex: 9, display: 'flex', gap: 6, alignItems: 'center' }}>
        <select
          value={profile}
          onChange={(e) => setProfile(e.target.value as RouteProfile)}
          style={{ padding: 6, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 12 }}
        >
          <option value="driving">Car</option>
          <option value="walking">Walk</option>
          <option value="cycling">Bike</option>
        </select>
        <button className="btn primary" onClick={getDirections} disabled={routing || !mapReady} style={{ padding: '6px 10px', fontSize: 12 }}>
          {routing ? '…' : 'Directions'}
        </button>
        {routeResult && (
          <button className="btn" onClick={clearRoute} style={{ padding: '6px 10px', fontSize: 12 }}>
            Clear
          </button>
        )}
        <button className="btn" onClick={() => setShowReport((s) => !s)} style={{ padding: '6px 10px', fontSize: 12 }}>
          Report hazard
        </button>
      </div>
      <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
        {(notice || routeError) && (
          <div style={{ pointerEvents: 'auto', background: 'var(--color-surface)', padding: 8, borderRadius: 8, fontSize: 13, border: '1px solid var(--color-border)' }}>
            {routeError || notice}
          </div>
        )}
        {showReport && (
          <div style={{ pointerEvents: 'auto', background: 'var(--color-surface)', padding: 10, borderRadius: 8, fontSize: 13, border: '1px solid var(--color-border)' }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Report a hazard (community, unverified)</div>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as HazardType)}
            style={{ width: '100%', padding: 6, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 12, marginBottom: 6 }}
          >
            {HAZARD_TYPES.map((h) => (
              <option key={h.type} value={h.type}>{h.emoji} {h.label}</option>
            ))}
          </select>
          <input
            value={reportDesc}
            onChange={(e) => setReportDesc(e.target.value)}
            placeholder="Description (optional)"
            style={{ width: '100%', padding: 6, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: 12, marginBottom: 6, boxSizing: 'border-box' }}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn primary" onClick={submitReport} disabled={reporting} style={{ padding: '6px 10px', fontSize: 12 }}>
              {reporting ? '…' : 'Submit'}
            </button>
            <button className="btn" onClick={() => setShowReport(false)} style={{ padding: '6px 10px', fontSize: 12 }}>
              Cancel
            </button>
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 6 }}>
            Stored on this device. Shared reports require a connection and are unverified until reviewed. Location is not uploaded without your consent.
          </div>
        </div>
      )}
      {routeResult && (
        <div style={{ pointerEvents: 'auto', background: 'var(--color-surface)', padding: 10, borderRadius: 8, fontSize: 13, border: '1px solid var(--color-border)', maxHeight: 220, overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, marginBottom: 6 }}>
            <span>{formatDistance(routeResult.distance)}</span>
            <span>{formatDuration(routeResult.duration)}</span>
            <button className="btn" onClick={() => setShowSteps((s) => !s)} style={{ padding: '2px 8px', fontSize: 11 }}>
              {showSteps ? 'Hide steps' : 'Steps'}
            </button>
          </div>
          {showSteps && (
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12 }}>
              {routeResult.steps.map((s, i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  {s.instruction}{s.distance ? ` (${formatDistance(s.distance)})` : ''}
                </li>
              ))}
            </ol>
          )}
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 6 }}>
            {userLocation ? 'Origin: your GPS location.' : originCenter ? 'Origin: map center when searched.' : 'Origin: current map center.'} Online routing via OSRM (public demo). Offline routing not available yet.
          </div>
        </div>
      )}
      </div>
      <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>Loading map…</div>}>
        <MapView ref={mapRef} onReady={() => setMapReady(true)} />
      </Suspense>
    </div>
  )
}
