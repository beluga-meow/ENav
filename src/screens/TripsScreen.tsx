import { useState } from 'react'

export default function TripsScreen() {
  const [mode, setMode] = useState<'walk'|'cycle'|'motorcycle'|'car'|'transit'|'delivery'>('walk')
  return (
    <div style={{ padding: 16 }}>
      <h2>Trips</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {(['walk','cycle','motorcycle','car','transit','delivery'] as const).map((m) => (
          <button key={m} className={`btn ${mode === m ? 'primary' : ''}`} onClick={() => setMode(m)}>
            {m}
          </button>
        ))}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <p>Selected mode: <strong>{mode}</strong></p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
          Routing engines and transit planner arrive in Phases 3–4.
        </p>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Delivery stops</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Multi-stop planner (Phase 5).</p>
      </div>
    </div>
  )
}
