export type RouteProfile = 'driving' | 'walking' | 'cycling'

export interface RouteStep {
  instruction: string
  distance: number // meters
  duration: number // seconds
  name: string
}

export interface RouteResult {
  distance: number // meters
  duration: number // seconds
  coordinates: [number, number][] // [lng, lat]
  steps: RouteStep[]
}

const OSRM_BASE = 'https://router.project-osrm.org/route/v1'

export async function fetchRoute(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  profile: RouteProfile,
): Promise<RouteResult> {
  const url = `${OSRM_BASE}/${profile}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true`
  const res = await fetch(url)
  if (!res.ok) throw new Error('routing failed')
  const data = await res.json()
  if (!data.routes || data.routes.length === 0) throw new Error('no route')
  const r = data.routes[0]
  const coords = (r.geometry.coordinates as [number, number][]).map(
    (c) => [c[0], c[1]] as [number, number],
  )
  const steps: RouteStep[] = []
  for (const leg of r.legs ?? []) {
    for (const s of leg.steps ?? []) {
      steps.push({
        instruction: formatInstruction(s),
        distance: s.distance ?? 0,
        duration: s.duration ?? 0,
        name: s.name ?? '',
      })
    }
  }
  return { distance: r.distance, duration: r.duration, coordinates: coords, steps }
}

function formatInstruction(step: any): string {
  const type = step?.maneuver?.type ?? 'continue'
  const modifier = step?.maneuver?.modifier
  const name = step?.name
  const dir = modifier ? ` ${modifier}` : ''
  const onto = name ? ` onto ${name}` : ''
  switch (type) {
    case 'depart':
      return `Head${dir}${onto}`.trim()
    case 'arrive':
      return 'Arrive at destination'
    case 'turn':
      return `Turn${dir}${onto}`.trim()
    case 'new name':
      return `Continue${onto}`.trim()
    case 'merge':
      return `Merge${dir}${onto}`.trim()
    case 'roundabout':
    case 'rotary':
      return `Take roundabout${onto}`.trim()
    case 'fork':
      return `Keep${dir}${onto}`.trim()
    default:
      return `Continue${onto}`.trim()
  }
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(1)} km`
}

export function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60)
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h} h ${m} min`
}
