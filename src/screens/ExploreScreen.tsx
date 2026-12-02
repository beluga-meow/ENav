const categories = ['Restaurants','Hospitals','Pharmacies','Gas stations','Parking','Convenience stores','Rest stops','ATMs','Tourist attractions','Transit stops']

export default function ExploreScreen() {
  return (
    <div style={{ padding: 16 }}>
      <h2>Explore</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
        {categories.map((c) => (
          <div key={c} className="card">{c}</div>
        ))}
      </div>
      <p className="empty-state">Place data integration (Phase 2).</p>
    </div>
  )
}
