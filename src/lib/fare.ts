// Fare estimates based on LTFRB published rates effective 2026-09-28.
// Source: LTFRB/DOTr fare adjustment announcement (Sept 28, 2026).
// These are planning estimates; actual fares depend on operator, distance,
// discounts, and regulatory updates. Not an official quote.

export type FareMode =
  | 'jeepney_traditional'
  | 'jeepney_modern'
  | 'bus_city_ordinary'
  | 'bus_city_aircon'
  | 'bus_prov_ordinary'
  | 'uv_express'
  | 'mrt'
  | 'lrt1'
  | 'lrt2'
  | 'tricycle'
  | 'taxi'
  | 'airport_taxi'
  | 'grab'

export interface FareResult {
  mode: FareMode
  label: string
  amountPhp: number
  discountedPhp: number
  note: string
}

interface Rate {
  base: number
  freeKm: number
  perKm: number
  label: string
  note: string
  kind: 'min-plus' | 'per-km-only' | 'flagdown-plus' | 'rail'
}

const RATES: Record<FareMode, Rate> = {
  jeepney_traditional: { base: 14, freeKm: 4, perKm: 2.0, label: 'Jeepney (traditional)', note: '₱14 first 4km + ₱2.00/km.', kind: 'min-plus' },
  jeepney_modern: { base: 17, freeKm: 4, perKm: 2.35, label: 'Jeepney (modern)', note: '₱17 first 4km + ~₱2.35/km.', kind: 'min-plus' },
  bus_city_ordinary: { base: 15, freeKm: 5, perKm: 2.49, label: 'City bus (ordinary)', note: '₱15 first 5km + ~₱2.49/km.', kind: 'min-plus' },
  bus_city_aircon: { base: 18, freeKm: 5, perKm: 2.98, label: 'City bus (aircon)', note: '₱18 first 5km + ~₱2.98/km.', kind: 'min-plus' },
  bus_prov_ordinary: { base: 12, freeKm: 5, perKm: 2.2, label: 'Provincial bus (ordinary)', note: '₱12 first 5km + ~₱2.20/km.', kind: 'min-plus' },
  uv_express: { base: 0, freeKm: 0, perKm: 3.0, label: 'UV Express', note: '₱3.00/km, no minimum.', kind: 'per-km-only' },
  mrt: { base: 13, freeKm: 0, perKm: 1.5, label: 'MRT-3', note: 'Distance-based estimate.', kind: 'rail' },
  lrt1: { base: 15, freeKm: 0, perKm: 1.5, label: 'LRT-1', note: 'Distance-based estimate.', kind: 'rail' },
  lrt2: { base: 15, freeKm: 0, perKm: 1.5, label: 'LRT-2', note: 'Distance-based estimate.', kind: 'rail' },
  tricycle: { base: 20, freeKm: 0, perKm: 0, label: 'Tricycle', note: 'Local negotiated fare; varies by LGU.', kind: 'min-plus' },
  taxi: { base: 65, freeKm: 0, perKm: 13.5, label: 'Taxi (metered)', note: '₱65 flag-down + ₱13.50/km.', kind: 'flagdown-plus' },
  airport_taxi: { base: 115, freeKm: 0.5, perKm: 13.5, label: 'Airport taxi', note: '₱115 first 500m + per km.', kind: 'flagdown-plus' },
  grab: { base: 85, freeKm: 0, perKm: 15, label: 'Grab/TNVS', note: 'Estimate incl. +₱20 base adjustment; surge not included.', kind: 'flagdown-plus' },
}

export function computeFare(mode: FareMode, distanceKm: number, discounted = false): FareResult {
  const r = RATES[mode]
  const dist = Math.max(0, distanceKm)
  let amount = 0
  if (r.kind === 'per-km-only') {
    amount = dist * r.perKm
    if (amount < r.perKm) amount = r.perKm // at least 1 km
  } else if (r.kind === 'flagdown-plus') {
    amount = r.base + Math.max(0, dist - r.freeKm) * r.perKm
  } else if (r.kind === 'rail') {
    amount = r.base + dist * r.perKm
  } else {
    // min-plus
    if (dist <= r.freeKm) amount = r.base
    else amount = r.base + (dist - r.freeKm) * r.perKm
    amount = Math.max(r.base, amount)
  }
  const final = Math.round(amount * 100) / 100
  const disc = discounted ? Math.round(final * 0.8 * 100) / 100 : final
  return {
    mode,
    label: r.label,
    amountPhp: final,
    discountedPhp: disc,
    note: r.note,
  }
}

export function allFares(distanceKm: number, discounted = false): FareResult[] {
  return (Object.keys(RATES) as FareMode[]).map((m) => computeFare(m, distanceKm, discounted))
}

export const DISCOUNT_ELIGIBLE = ['student', 'senior', 'pwd'] as const
export type DiscountType = (typeof DISCOUNT_ELIGIBLE)[number]
