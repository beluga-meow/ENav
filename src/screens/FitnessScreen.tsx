import { useState } from 'react'

export default function FitnessScreen() {
  const [notice, setNotice] = useState<string | null>(null)
  return (
    <div style={{ padding: 16 }}>
      <h2>Fitness</h2>
      <div className="card" style={{ marginTop: 12 }}>
        <p>Activity tracking (GPS, pace, distance) arrives in Phase 6.</p>
        <button className="btn primary" style={{ marginTop: 8 }} onClick={() => setNotice('Activity tracking arrives in Phase 6.')}>Start workout</button>
        {notice && <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 8 }}>{notice}</p>}
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>History</h3>
        <p className="empty-state">No activities recorded yet.</p>
      </div>
    </div>
  )
}
