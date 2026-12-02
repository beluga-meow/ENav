import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import type { MapViewHandle } from '../components/MapView'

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

  // GPS tracking once map is ready
  useEffect(() => {
    if (!mapReady) return
    if (!navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (p) => {
        mapRef.current?.setUserLocation(p.coords.latitude, p.coords.longitude)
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
      mapRef.current?.flyTo(lng, lat, 15)
      mapRef.current?.setDestination(lat, lng, label)
    } catch {
      setNotice('Search failed. Check your connection.')
    } finally {
      setSearching(false)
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
      <div style={{ position: 'absolute', top: 56, right: 8, zIndex: 9 }}>
        <span className="offline-badge">{online ? 'Online' : 'Offline'}</span>
      </div>
      {notice && (
        <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8, zIndex: 10, background: 'var(--color-surface)', padding: 8, borderRadius: 8, fontSize: 13, border: '1px solid var(--color-border)' }}>
          {notice}
        </div>
      )}
      <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>Loading map…</div>}>
        <MapView ref={mapRef} onReady={() => setMapReady(true)} />
      </Suspense>
    </div>
  )
}
