import { NavLink, Routes, Route } from 'react-router-dom'
import MapScreen from './screens/MapScreen'
import ExploreScreen from './screens/ExploreScreen'
import TripsScreen from './screens/TripsScreen'
import FitnessScreen from './screens/FitnessScreen'
import ProfileScreen from './screens/ProfileScreen'

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">ENav</header>
      <main className="app-content">
        <Routes>
          <Route path="/" element={<MapScreen />} />
          <Route path="/explore" element={<ExploreScreen />} />
          <Route path="/trips" element={<TripsScreen />} />
          <Route path="/fitness" element={<FitnessScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
        </Routes>
      </main>
      <nav className="bottom-nav">
        <NavLink to="/" end>Map</NavLink>
        <NavLink to="/explore">Explore</NavLink>
        <NavLink to="/trips">Trips</NavLink>
        <NavLink to="/fitness">Fitness</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </nav>
    </div>
  )
}
