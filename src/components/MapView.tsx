import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

export interface MapViewHandle {
  flyTo: (lng: number, lat: number, zoom?: number) => void
  setUserLocation: (lat: number, lng: number) => void
  setDestination: (lat: number, lng: number, label: string) => void
}

export interface MapViewProps {
  onReady?: () => void
}

const DEFAULT_CENTER: [number, number] = [120.9842, 14.5995]
const DEFAULT_ZOOM = 11

const MapView = forwardRef<MapViewHandle, MapViewProps>(function MapView({ onReady }, ref) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const userMarkerRef = useRef<maplibregl.Marker | null>(null)
  const destMarkerRef = useRef<maplibregl.Marker | null>(null)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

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
    map.on('load', () => onReadyRef.current?.())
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
  }), [])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
})

export default MapView
