import { useEffect, useRef, useState } from 'react'
import { db, type Activity } from '../lib/db'
import { haversineKm } from '../lib/hazards'

export default function FitnessScreen() {
  const [mode, setMode] = useState<'walk' | 'run' | 'cycle'>('walk')
  const [tracking, setTracking] = useState(false)
  const [points, setPoints] = useState<{ lat: number; lng: number; t: number }[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [history, setHistory] = useState<Activity[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const watchId = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const timerRef = useRef<number | null>(null)

  async function loadHistory() {
    const rows = await db.activities.orderBy('startedAt').reverse().limit(20).toArray()
    setHistory(rows)
  }

  useEffect(() => {
    let active = true
    ;(async () => {
      const rows = await db.activities.orderBy('startedAt').reverse().limit(20).toArray()
      if (active) setHistory(rows)
    })()
    return () => { active = false }
  }, [])

  function distanceM(pts: { lat: number; lng: number }[]) {
    let d = 0
    for (let i = 1; i < pts.length; i++) d += haversineKm(pts[i - 1].lat, pts[i - 1].lng, pts[i].lat, pts[i].lng) * 1000
    return d
  }

  function start() {
    if (!navigator.geolocation) { setNotice('Geolocation not supported.'); return }
    setPoints([])
    setElapsed(0)
    startRef.current = Date.now()
    setTracking(true)
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        setPoints((prev) => [...prev, { lat: p.coords.latitude, lng: p.coords.longitude, t: Date.now() }])
      },
      (err) => setNotice(`GPS: ${err.message}`),
      { enableHighAccuracy: true, maximumAge: 2000 },
    )
    timerRef.current = window.setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000)
  }

  async function stop() {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    if (timerRef.current != null) clearInterval(timerRef.current)
    watchId.current = null
    timerRef.current = null
    setTracking(false)
    const dist = distanceM(points)
    const dur = Math.max(1, elapsed)
    const pace = dist > 0 ? (dur / 60) / (dist / 1000) : null
    await db.activities.add({
      mode,
      startedAt: startRef.current,
      endedAt: Date.now(),
      distanceM: Math.round(dist),
      durationS: dur,
      avgPaceMinPerKm: pace,
      points,
    })
    await loadHistory()
    setNotice(`Saved: ${(dist / 1000).toFixed(2)} km in ${Math.floor(dur / 60)}:${String(dur % 60).padStart(2, '0')}.`)
  }

  useEffect(() => () => {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    if (timerRef.current != null) clearInterval(timerRef.current)
  }, [])

  const dist = distanceM(points)

  return (
    <div style={{ padding: 16 }}>
      <h2>Fitness</h2>
      <div className="card" style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          {(['walk', 'run', 'cycle'] as const).map((m) => (
            <button key={m} className={`btn ${mode === m ? 'primary' : ''}`} onClick={() => setMode(m)} disabled={tracking}>{m}</button>
          ))}
        </div>
        {!tracking ? (
          <button className="btn primary" onClick={start}>Start workout</button>
        ) : (
          <button className="btn" onClick={stop}>Stop & save</button>
        )}
        {tracking && (
          <div style={{ marginTop: 8, fontSize: 13 }}>
            <div>Time: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</div>
            <div>Distance: {(dist / 1000).toFixed(2)} km</div>
            <div>Points: {points.length}</div>
          </div>
        )}
        {notice && <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 8 }}>{notice}</p>}
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>History</h3>
        {history.length === 0 && <p className="empty-state">No activities recorded yet.</p>}
        {history.map((a) => (
          <div key={a.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--color-border)', fontSize: 13 }}>
            <strong>{a.mode}</strong> · {(a.distanceM / 1000).toFixed(2)} km · {Math.floor(a.durationS / 60)}:{String(a.durationS % 60).padStart(2, '0')}
            {a.avgPaceMinPerKm ? ` · ${a.avgPaceMinPerKm.toFixed(2)} min/km` : ''}
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{new Date(a.startedAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
