import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

export interface MapViewHandle {
  flyTo: (lng: number, lat: number, zoom?: number) => void
  setUserLocation: (lat: number, lng: number) => void
  setDestination: (lat: number, lng: number, label: string) => void
  setRoute: (coords: [number, number][]) => void
  clearRoute: () => void
  fitRoute: (coords: [number, number][]) => void
  getCenter: () => { lat: number; lng: number } | null
  setHazardMarkers: (hazards: { id: number; lat: number; lng: number; type: string; color: string; emoji: string }[]) => void
  clearHazardMarkers: () => void
}

export interface MapViewProps {
  onReady?: () => void
}

const DEFAULT_CENTER: [number, number] = [120.9842, 14.5995]
const DEFAULT_ZOOM = 11

function addRouteLayer(map: maplibregl.Map, coords: [number, number][]) {
  const data = {
    type: 'Feature' as const,
    properties: {},
    geometry: { type: 'LineString' as const, coordinates: coords },
  }
  const existing = map.getSource('route') as maplibregl.GeoJSONSource | undefined
  if (existing) {
    existing.setData(data)
    return
  }
  map.addSource('route', { type: 'geojson', data })
  map.addLayer({
    id: 'route',
    type: 'line',
    source: 'route',
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': '#2563eb', 'line-width': 5, 'line-opacity': 0.85 },
  })
}

function removeRouteLayer(map: maplibregl.Map) {
  if (map.getLayer('route')) map.removeLayer('route')
  if (map.getSource('route')) map.removeSource('route')
}

const MapView = forwardRef<MapViewHandle, MapViewProps>(function MapView({ onReady }, ref) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const userMarkerRef = useRef<maplibregl.Marker | null>(null)
  const destMarkerRef = useRef<maplibregl.Marker | null>(null)
  const hazardMarkersRef = useRef<maplibregl.Marker[]>([])
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady
  const pendingRouteRef = useRef<[number, number][] | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
      },
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    })
    map.addControl(new maplibregl.NavigationControl(), 'top-right')
    mapRef.current = map
    let readyFired = false
    const fireReady = () => {
      if (readyFired) return
      readyFired = true
      onReadyRef.current?.()
      if (pendingRouteRef.current) {
        addRouteLayer(map, pendingRouteRef.current)
      }
    }
    // 'load' waits for the first visually complete render (all tiles); in
    // restricted/offline environments it may never fire. 'styledata' fires as
    // soon as the style is parsed, which is the right readiness signal.
    map.on('styledata', () => {
      if (map.isStyleLoaded()) fireReady()
    })
    map.on('load', fireReady)
    // Fallback: never leave the UI stuck on "Loading map…".
    window.setTimeout(() => {
      if (mapRef.current === map) fireReady()
    }, 3000)
    if (map.isStyleLoaded()) fireReady()
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useImperativeHandle(ref, () => ({
    flyTo: (lng, lat, zoom = 15) => {
      mapRef.current?.flyTo({ center: [lng, lat], zoom })
    },
    setUserLocation: (lat, lng) => {
      const map = mapRef.current
      if (!map) return
      if (!userMarkerRef.current) {
        userMarkerRef.current = new maplibregl.Marker({ color: '#2563eb' })
          .setLngLat([lng, lat])
          .addTo(map)
      } else {
        userMarkerRef.current.setLngLat([lng, lat])
      }
    },
    setDestination: (lat, lng, label) => {
      const map = mapRef.current
      if (!map) return
      destMarkerRef.current?.remove()
      destMarkerRef.current = new maplibregl.Marker({ color: '#dc2626' })
        .setLngLat([lng, lat])
        .setPopup(new maplibregl.Popup().setText(label))
        .addTo(map)
    },
    setRoute: (coords) => {
      const map = mapRef.current
      pendingRouteRef.current = coords
      if (map && map.isStyleLoaded()) addRouteLayer(map, coords)
    },
    clearRoute: () => {
      const map = mapRef.current
      pendingRouteRef.current = null
      if (map) removeRouteLayer(map)
    },
    fitRoute: (coords) => {
      const map = mapRef.current
      if (!map || coords.length === 0) return
      const bounds = new maplibregl.LngLatBounds(coords[0], coords[0])
      coords.forEach((c) => bounds.extend(c))
      map.fitBounds(bounds, { padding: 60, maxZoom: 16, duration: 800 })
    },
    getCenter: () => {
      const map = mapRef.current
      if (!map) return null
      const c = map.getCenter()
      return { lat: c.lat, lng: c.lng }
    },
    setHazardMarkers: (hazards) => {
      const map = mapRef.current
      if (!map) return
      hazardMarkersRef.current.forEach((m) => m.remove())
      hazardMarkersRef.current = hazards.map((h) => {
        const el = document.createElement('div')
        el.textContent = h.emoji
        el.style.fontSize = '18px'
        el.style.lineHeight = '1'
        el.title = h.type
        return new maplibregl.Marker({ element: el }).setLngLat([h.lng, h.lat]).addTo(map)
      })
    },
    clearHazardMarkers: () => {
      hazardMarkersRef.current.forEach((m) => m.remove())
      hazardMarkersRef.current = []
    },
  }), [])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
})

export default MapView
