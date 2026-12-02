import { useEffect, useState } from 'react'
import { db, type Delivery } from '../lib/db'

export default function DeliverScreen() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [title, setTitle] = useState('')
  const [stop, setStop] = useState('')
  const [stops, setStops] = useState<string[]>([])

  async function refresh() {
    const rows = await db.deliveries.orderBy('createdAt').reverse().toArray()
    setDeliveries(rows)
  }

  useEffect(() => {
    let active = true
    ;(async () => {
      const rows = await db.deliveries.orderBy('createdAt').reverse().toArray()
      if (active) setDeliveries(rows)
    })()
    return () => { active = false }
  }, [])

  async function addDelivery() {
    if (!title.trim() || stops.length === 0) return
    await db.deliveries.add({
      title: title.trim(),
      stops: stops.map((s) => ({ label: s, done: false })),
      createdAt: Date.now(),
      status: 'planned',
    })
    setTitle('')
    setStops([])
    setStop('')
    await refresh()
  }

  async function toggleStop(id: number | undefined, idx: number) {
    if (id == null) return
    const d = deliveries.find((x) => x.id === id)
    if (!d) return
    const newStops = d.stops.map((s, i) => (i === idx ? { ...s, done: !s.done } : s))
    const allDone = newStops.every((s) => s.done)
    await db.deliveries.update(id, { stops: newStops, status: allDone ? 'done' : 'in_progress' })
    await refresh()
  }

  async function remove(id?: number) {
    if (id == null) return
    await db.deliveries.delete(id)
    await refresh()
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Delivery & errands</h2>
      <div className="card" style={{ marginTop: 12 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Errand / delivery title"
          style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', marginBottom: 8, boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={stop}
            onChange={(e) => setStop(e.target.value)}
            placeholder="Add a stop"
            style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
            onKeyDown={(e) => { if (e.key === 'Enter' && stop.trim()) { setStops((s) => [...s, stop.trim()]); setStop('') } }}
          />
          <button className="btn" onClick={() => { if (stop.trim()) { setStops((s) => [...s, stop.trim()]); setStop('') } }}>Add</button>
        </div>
        {stops.length > 0 && (
          <ul style={{ paddingLeft: 18, fontSize: 13, marginTop: 8 }}>
            {stops.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        )}
        <button className="btn primary" style={{ marginTop: 8 }} onClick={addDelivery} disabled={!title.trim() || stops.length === 0}>
          Save plan
        </button>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 6 }}>
          Stored on this device. Route optimization arrives with offline routing.
        </p>
      </div>
      <div style={{ marginTop: 12 }}>
        {deliveries.length === 0 && <p className="empty-state">No deliveries planned yet.</p>}
        {deliveries.map((d) => (
          <div key={d.id} className="card" style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{d.title}</strong>
              <button className="btn" onClick={() => remove(d.id)} style={{ fontSize: 11, padding: '2px 8px' }}>Delete</button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 6 }}>{d.status}</div>
            <ul style={{ paddingLeft: 18, fontSize: 13, margin: 0 }}>
              {d.stops.map((s, i) => (
                <li key={i} style={{ textDecoration: s.done ? 'line-through' : 'none' }}>
                  <label>
                    <input type="checkbox" checked={s.done} onChange={() => toggleStop(d.id, i)} style={{ marginRight: 6 }} />
                    {s.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
