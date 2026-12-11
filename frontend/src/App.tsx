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
      <footer className="mt-16 border-t border-[#e7e8df] bg-[#f0f1e8]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-8 text-xs text-charcoal/55 sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#193b2e] text-[#d6e478]">
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M7.5 8.5 10 5h7l-2.2 3.5M16.5 15.5 14 19H7l2.2-3.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 9a7 7 0 0 1 11-2.2M18 15a7 7 0 0 1-11 2.2" strokeLinecap="round" />
              </svg>
            </span>
            <span>
              <span className="block font-extrabold tracking-[-0.03em] text-[#193b2e]">wastematch.</span>
              <span className="mt-0.5 block text-[10px]">Good things, going around.</span>
            </span>
          </Link>
          <div className="flex flex-wrap gap-x-6 gap-y-3 font-semibold">
            <Link to="/explore" className="transition hover:text-[#315a42]">Explore</Link>
            <Link to="/post" className="transition hover:text-[#315a42]">Pass something on</Link>
            <Link to="/requirements" className="transition hover:text-[#315a42]">Ask your neighbours</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
