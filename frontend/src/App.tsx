import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Explore from './pages/Explore'
import PostSurplus from './pages/PostSurplus'
import MaterialDetails from './pages/MaterialDetails'
import Requirements from './pages/Requirements'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/materials/:id" element={<MaterialDetails />} />
          <Route path="/requirements" element={<Requirements />} />
          <Route
            path="/post"
            element={<ProtectedRoute><PostSurplus /></ProtectedRoute>}
          />
          <Route
            path="/dashboard"
            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/profile"
            element={<ProtectedRoute><Profile /></ProtectedRoute>}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="border-t border-charcoal/10 bg-[#eff2e9]">
        <div className="max-w-7xl mx-auto px-5 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-charcoal/55">
          <p><span className="font-semibold text-charcoal">WasteMatch</span> · Useful things, moving to their next home.</p>
          <div className="flex gap-5">
            <Link to="/explore" className="hover:text-forest-800">Browse items</Link>
            <Link to="/post" className="hover:text-forest-800">List surplus</Link>
            <Link to="/requirements" className="hover:text-forest-800">Post a need</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
