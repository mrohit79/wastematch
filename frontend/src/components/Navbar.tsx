import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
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
    { to: '/explore', label: 'Browse items' },
    { to: '/post', label: 'List an item' },
    { to: '/requirements', label: 'Post a need' },
  ]

  return (
    <header className="sticky top-0 z-40 bg-offwhite/95 backdrop-blur border-b border-charcoal/10">
      <div className="max-w-7xl mx-auto px-5 h-[68px] flex items-center justify-between gap-5">
        <Link to="/" className="flex items-center gap-2.5 text-forest-900" aria-label="WasteMatch home">
          <span className="w-9 h-9 bg-forest-800 text-white flex items-center justify-center text-xs font-bold">WM</span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold">WasteMatch</span>
            <span className="hidden sm:block text-[10px] text-charcoal/50">THE REUSE MARKET</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-forest-800' : 'text-charcoal/65 hover:text-charcoal'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <NotificationMenu />
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-label="Open account menu"
                  aria-expanded={profileOpen}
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

        <div className="md:hidden flex items-center gap-4">
          {user && <NotificationMenu />}
          <button
            className="text-sm font-semibold text-forest-800"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-charcoal/10 px-5 py-4 flex flex-col gap-1 bg-offwhite">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `py-2.5 text-sm font-medium ${isActive ? 'text-forest-800' : 'text-charcoal/75'}`}
            >
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="py-2.5 text-sm font-medium">Dashboard</Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="py-2.5 text-sm font-medium">Profile</Link>
              <button onClick={() => { logout(); setMobileOpen(false); navigate('/') }} className="py-2.5 text-sm font-medium text-red-700 text-left">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2.5 text-sm font-medium">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="py-2.5 text-sm font-medium">Create account</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
