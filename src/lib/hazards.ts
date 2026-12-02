import { db, type HazardReport, type HazardType } from './db'

export const HAZARD_TYPES: { type: HazardType; label: string; emoji: string; color: string }[] = [
  { type: 'pothole', label: 'Pothole / hole in road', emoji: '🕳️', color: '#dc2626' },
  { type: 'flood', label: 'Flood / baha', emoji: '🌊', color: '#2563eb' },
  { type: 'landslide', label: 'Landslide', emoji: '⛰️', color: '#92400e' },
  { type: 'fallen_tree', label: 'Fallen tree', emoji: '🌳', color: '#16a34a' },
  { type: 'traffic', label: 'Heavy traffic', emoji: '🚗', color: '#f59e0b' },
  { type: 'other', label: 'Other hazard', emoji: '⚠️', color: '#7c3aed' },
]

export function hazardMeta(type: HazardType) {
  return HAZARD_TYPES.find((h) => h.type === type) ?? HAZARD_TYPES[HAZARD_TYPES.length - 1]
}

export async function addHazardReport(report: Omit<HazardReport, 'id' | 'createdAt' | 'status' | 'verified'>) {
  const now = Date.now()
  const id = await db.hazardReports.add({
    ...report,
    createdAt: now,
    status: 'pending',
    verified: false,
  })
  return id
}

export async function listHazardReports(limit = 100) {
  return db.hazardReports.orderBy('createdAt').reverse().limit(limit).toArray()
}

export async function deleteHazardReport(id: number) {
  await db.hazardReports.delete(id)
}

export interface WeatherSnapshot {
  temperatureC: number | null
  weatherCode: number | null
  windSpeedKmh: number | null
  rainProbabilityPct: number | null
  fetchedAt: number
}

const WMO: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
}

export function weatherCodeLabel(code: number | null): string {
  if (code === null) return 'Unknown'
  return WMO[code] ?? 'Unknown'
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export async function fetchWeather(lat: number, lng: number): Promise<WeatherSnapshot> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,weather_code,wind_speed_10m&hourly=precipitation_probability&forecast_days=1&timezone=auto`
  const res = await fetch(url)
  if (!res.ok) throw new Error('weather fetch failed')
  const data = await res.json()
  const rainProb = Array.isArray(data?.hourly?.precipitation_probability)
    ? data.hourly.precipitation_probability[0]
    : null
  return {
    temperatureC: data?.current?.temperature_2m ?? null,
    weatherCode: data?.current?.weather_code ?? null,
    windSpeedKmh: data?.current?.wind_speed_10m ?? null,
    rainProbabilityPct: typeof rainProb === 'number' ? rainProb : null,
    fetchedAt: Date.now(),
  }
}
