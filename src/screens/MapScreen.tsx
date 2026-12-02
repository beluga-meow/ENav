import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import type { MapViewHandle } from '../components/MapView'
import { fetchRoute, formatDistance, formatDuration, type RouteProfile, type RouteResult } from '../lib/routing'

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
      <div style={{ position: 'absolute', top: 56, right: 8, zIndex: 9 }}>
        <span className="offline-badge">{online ? 'Online' : 'Offline'}</span>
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
      </div>
      {(notice || routeError) && (
        <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8, zIndex: 10, background: 'var(--color-surface)', padding: 8, borderRadius: 8, fontSize: 13, border: '1px solid var(--color-border)' }}>
          {routeError || notice}
        </div>
      )}
      {routeResult && (
        <div style={{ position: 'absolute', bottom: routeError || notice ? 56 : 8, left: 8, right: 8, zIndex: 10, background: 'var(--color-surface)', padding: 10, borderRadius: 8, fontSize: 13, border: '1px solid var(--color-border)', maxHeight: 220, overflowY: 'auto' }}>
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
      <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>Loading map…</div>}>
        <MapView ref={mapRef} onReady={() => setMapReady(true)} />
      </Suspense>
    </div>
  )
}
