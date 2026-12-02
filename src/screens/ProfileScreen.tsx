import { useEffect, useState } from 'react'
import { db, type DownloadedRegion } from '../lib/db'

export default function ProfileScreen() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [placeCount, setPlaceCount] = useState(0)
  const [regions, setRegions] = useState<DownloadedRegion[]>([])
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  async function refresh() {
    setPlaceCount(await db.savedPlaces.count())
    setRegions(await db.downloadedRegions.toArray())
  }

  useEffect(() => {
    let active = true
    ;(async () => {
      const places = await db.savedPlaces.count()
      const downloaded = await db.downloadedRegions.toArray()
      if (active) {
        setPlaceCount(places)
        setRegions(downloaded)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  async function removeRegion(id?: number) {
    if (id == null) return
    await db.downloadedRegions.delete(id)
    await refresh()
  }

  const totalBytes = regions.reduce((s, r) => s + (r.sizeBytes || 0), 0)

  return (
    <div style={{ padding: 16 }}>
      <h2>Profile</h2>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Appearance</h3>
        <button className="btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          Switch to {theme === 'dark' ? 'light' : 'dark'} theme
        </button>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Offline storage</h3>
        <p>Saved places: {placeCount}</p>
        <p>Downloaded regions: {regions.length}</p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
          Total package size: {(totalBytes / (1024 * 1024)).toFixed(1)} MB
        </p>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Map packages</h3>
        {regions.length === 0 && (
          <p className="empty-state" style={{ padding: 'var(--space-4)' }}>No map packages downloaded yet.</p>
        )}
        {regions.map((r) => (
          <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--color-border)' }}>
            <div>
              <strong>{r.name}</strong>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                v{r.version} · {(r.sizeBytes / (1024 * 1024)).toFixed(1)} MB
              </div>
            </div>
            <button className="btn" onClick={() => removeRegion(r.id)}>Remove</button>
          </div>
        ))}
        <button
          className="btn primary"
          style={{ marginTop: 12 }}
          onClick={() => setNotice('Region downloads require the ENav backend (Phase 7).')}
        >
          Download a region
        </button>
        {notice && <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 8 }}>{notice}</p>}
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ margin: '0 0 8px' }}>Privacy</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
          No account required for basic navigation. Location history is not uploaded.
        </p>
      </div>
    </div>
  )
}
