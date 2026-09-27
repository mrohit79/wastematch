import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import NotificationMenu from './NotificationMenu'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const links = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore' },
    { to: '/post', label: 'Post Surplus' },
    { to: '/requirements', label: 'Find What I Need' },
  ]

  return (
    <header className="sticky top-0 z-40 bg-offwhite/90 backdrop-blur border-b border-charcoal/10">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="text-lg font-bold tracking-tight text-forest-700">
          WasteMatch
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="text-sm text-charcoal/75 hover:text-charcoal font-medium">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <NotificationMenu />
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((o) => !o)}
                  className="w-9 h-9 rounded-full bg-forest-600 text-offwhite text-sm font-semibold flex items-center justify-center"
                >
                  {user.name.charAt(0).toUpperCase()}
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-44 rounded-lg border border-charcoal/10 bg-white shadow-lg py-1">
                    <Link to="/dashboard" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-cream">Dashboard</Link>
                    <Link to="/profile" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-cream">Profile</Link>
                    <button
                      onClick={() => { logout(); setProfileOpen(false); navigate('/') }}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-cream"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-charcoal/75 hover:text-charcoal">Login</Link>
              <Link to="/register" className="text-sm font-medium bg-forest-600 text-offwhite px-4 py-2 rounded-md hover:bg-forest-700">
                Register
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden text-2xl" onClick={() => setMobileOpen((o) => !o)} aria-label="Menu">
          ☰
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-charcoal/10 px-5 py-4 flex flex-col gap-3 bg-offwhite">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="text-sm font-medium">Dashboard</Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="text-sm font-medium">Profile</Link>
              <button onClick={() => { logout(); setMobileOpen(false); navigate('/') }} className="text-sm font-medium text-red-600 text-left">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="text-sm font-medium">Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
