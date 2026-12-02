import { useState } from 'react'
import { allFares } from '../lib/fare'

export default function FareScreen() {
  const [km, setKm] = useState(5)
  const [discounted, setDiscounted] = useState(false)
  const results = allFares(km, discounted)

  return (
    <div style={{ padding: 16 }}>
      <h2>Fare calculator</h2>
      <div className="card" style={{ marginTop: 12 }}>
        <label style={{ fontSize: 13 }}>Distance (km)</label>
        <input
          type="number"
          value={km}
          min={0}
          step={0.5}
          onChange={(e) => setKm(Number(e.target.value))}
          style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', marginTop: 4 }}
        />
        <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <input type="checkbox" checked={discounted} onChange={(e) => setDiscounted(e.target.checked)} />
          Apply 20% discount (student / senior / PWD)
        </label>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 6 }}>
          Estimates only (LTFRB rates eff. 2026-09-28). Actual fares vary by operator, discounts, and regulation.
        </p>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Estimated fares</h3>
        {results.map((r) => (
          <div key={r.mode} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-border)', fontSize: 13 }}>
            <div>
              <strong>{r.label}</strong>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{r.note}</div>
            </div>
            <span>₱{(discounted ? r.discountedPhp : r.amountPhp).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Public transport schedules</h3>
        <p className="empty-state" style={{ padding: 'var(--space-4)' }}>
          Verified schedule data is not bundled yet. Routes/schedules will appear here once a verified dataset is loaded. No invented routes are shown.
        </p>
      </div>
    </div>
  )
}
