import { NavLink, Routes, Route, Link } from 'react-router-dom'
import { useState } from 'react'
import MapScreen from './screens/MapScreen'
import ExploreScreen from './screens/ExploreScreen'
import FareScreen from './screens/FareScreen'
import DeliverScreen from './screens/DeliverScreen'
import FitnessScreen from './screens/FitnessScreen'
import ProfileScreen from './screens/ProfileScreen'
import { t, type Lang } from './lib/i18n'

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  return (
    <div className="app-shell">
      <header className="app-header">
        ENav
        <span style={{ marginLeft: 12, fontSize: 12 }}>
          <Link to="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>{t(lang, 'profile')}</Link>
        </span>
        <button
          className="btn"
          style={{ marginLeft: 'auto', fontSize: 11, padding: '2px 8px' }}
          onClick={() => setLang(lang === 'en' ? 'fil' : 'en')}
          aria-label="Toggle language"
        >
          {lang === 'en' ? 'FIL' : 'EN'}
        </button>
      </header>
      <main className="app-content">
        <Routes>
          <Route path="/" element={<MapScreen />} />
          <Route path="/places" element={<ExploreScreen />} />
          <Route path="/fare" element={<FareScreen />} />
          <Route path="/deliver" element={<DeliverScreen />} />
          <Route path="/fitness" element={<FitnessScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
        </Routes>
      </main>
      <nav className="bottom-nav">
        <NavLink to="/" end>{t(lang, 'map')}</NavLink>
        <NavLink to="/places">{t(lang, 'places')}</NavLink>
        <NavLink to="/fare">{t(lang, 'fare')}</NavLink>
        <NavLink to="/deliver">{t(lang, 'deliver')}</NavLink>
        <NavLink to="/fitness">{t(lang, 'fitness')}</NavLink>
      </nav>
    </div>
  )
}
