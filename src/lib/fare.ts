// Fare estimates based on publicly published minimum fares (LTFRB/DOTr).
// These are ESTIMATES for planning only; actual fares depend on operator,
// distance, discounts, and regulatory updates. Not an official quote.

export type FareMode = 'jeepney' | 'bus_ordinary' | 'bus_aircon' | 'mrt' | 'lrt1' | 'lrt2' | 'tricycle' | 'taxi' | 'grab'

export interface FareResult {
  mode: FareMode
  label: string
  amountPhp: number
  note: string
}

const RATES: Record<FareMode, { base: number; perKm?: number; min: number; label: string; note: string }> = {
  jeepney: { base: 13, perKm: 1.8, min: 13, label: 'Jeepney', note: 'Modern/PUJ minimum fare; +per km after 4km (estimate).' },
  bus_ordinary: { base: 13, perKm: 2.2, min: 13, label: 'Bus (ordinary)', note: 'Estimate; varies by operator.' },
  bus_aircon: { base: 15, perKm: 2.6, min: 15, label: 'Bus (aircon)', note: 'Estimate; varies by operator.' },
  mrt: { base: 13, perKm: 0, min: 13, label: 'MRT-3', note: 'Distance-based; flat estimate shown.' },
  lrt1: { base: 15, perKm: 0, min: 15, label: 'LRT-1', note: 'Distance-based; flat estimate shown.' },
  lrt2: { base: 15, perKm: 0, min: 15, label: 'LRT-2', note: 'Distance-based; flat estimate shown.' },
  tricycle: { base: 20, perKm: 0, min: 20, label: 'Tricycle', note: 'Local negotiated fare; varies by LGU.' },
  taxi: { base: 40, perKm: 13.5, min: 40, label: 'Taxi (metered)', note: 'Flag-down + per km estimate.' },
  grab: { base: 45, perKm: 15, min: 45, label: 'Grab (ride-hail)', note: 'Estimate; surge not included.' },
}

export function computeFare(mode: FareMode, distanceKm: number): FareResult {
  const r = RATES[mode]
  const dist = Math.max(0, distanceKm)
  let amount = r.base
  if (r.perKm && r.perKm > 0) {
    const extraKm = Math.max(0, dist - 4)
    amount = r.base + extraKm * r.perKm
  }
  amount = Math.max(r.min, amount)
  // rail: simple distance band
  if (mode === 'mrt' || mode === 'lrt1' || mode === 'lrt2') {
    amount = r.base + Math.round(dist * 1.5)
  }
  return { mode, label: r.label, amountPhp: Math.round(amount * 100) / 100, note: r.note }
}

export function allFares(distanceKm: number): FareResult[] {
  return (Object.keys(RATES) as FareMode[]).map((m) => computeFare(m, distanceKm))
}
