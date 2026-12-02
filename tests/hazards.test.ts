import { describe, it, expect } from 'vitest'
import { hazardMeta, weatherCodeLabel, HAZARD_TYPES } from '../src/lib/hazards'

describe('hazards', () => {
  it('has unique hazard types', () => {
    const types = HAZARD_TYPES.map((h) => h.type)
    expect(new Set(types).size).toBe(types.length)
  })

  it('hazardMeta returns matching meta', () => {
    const m = hazardMeta('flood')
    expect(m.type).toBe('flood')
    expect(m.emoji).toBe('🌊')
  })

  it('hazardMeta falls back for unknown', () => {
    const m = hazardMeta('other' as any)
    expect(m).toBeDefined()
  })

  it('weatherCodeLabel maps known codes', () => {
    expect(weatherCodeLabel(0)).toBe('Clear sky')
    expect(weatherCodeLabel(63)).toBe('Moderate rain')
    expect(weatherCodeLabel(95)).toBe('Thunderstorm')
  })

  it('weatherCodeLabel returns Unknown for null/unknown', () => {
    expect(weatherCodeLabel(null)).toBe('Unknown')
    expect(weatherCodeLabel(999)).toBe('Unknown')
  })
})
