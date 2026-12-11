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
    <header className="sticky top-0 z-40 border-b border-[#e7e8df] bg-[#fafaf5]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-7 lg:px-10">
        <Link to="/" className="group flex items-center gap-3 text-[#193b2e]" aria-label="WasteMatch home">
          <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#193b2e] text-[#d6e478] shadow-sm transition group-hover:rotate-[-6deg]">
            <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M7.5 8.5 10 5h7l-2.2 3.5M16.5 15.5 14 19H7l2.2-3.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6 9a7 7 0 0 1 11-2.2M18 15a7 7 0 0 1-11 2.2" strokeLinecap="round" />
              <path d="m5.5 6.5.5 3 3-.5M18.5 17.5l-.5-3-3 .5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-extrabold tracking-[-0.04em]">wastematch<span className="text-[#799b5e]">.</span></span>
            <span className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-charcoal/45 sm:block">Good things go around</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[#e6e8df] bg-white/70 p-1 md:flex" aria-label="Main navigation">
          {links.filter((link) => link.to !== '/post').map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${isActive ? 'bg-[#eaf0dd] text-[#264b32]' : 'text-charcoal/65 hover:bg-[#f1f2eb] hover:text-charcoal'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <NotificationMenu />
              <Link to="/post" className="rounded-full bg-[#193b2e] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#315a42]">Give something a second life <span className="ml-1 text-[#d6e478]">↗</span></Link>
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-label="Open account menu"
                  aria-expanded={profileOpen}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#dfe8cc] text-sm font-bold text-[#264b32] shadow-sm ring-1 ring-[#d9dfd0] transition hover:scale-105"
                >
                  {user.name.charAt(0).toUpperCase()}
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-48 rounded-2xl border border-[#e6e8df] bg-white py-2 shadow-xl shadow-[#1c3220]/10">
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
              <Link to="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-charcoal/70 transition hover:text-[#193b2e]">Log in</Link>
              <Link to="/register" className="rounded-full bg-[#193b2e] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#315a42]">
                Join the circle <span className="ml-1 text-[#d6e478]">↗</span>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 md:hidden">
          {user && <NotificationMenu />}
          <button
            className="rounded-full border border-[#dfe2d7] px-4 py-2 text-xs font-bold text-[#264b32]"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="flex flex-col gap-1 border-t border-[#e7e8df] bg-[#fafaf5] px-5 py-4 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-[#eaf0dd] text-[#264b32]' : 'text-charcoal/75'}`}
            >
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold">Dashboard</Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold">Profile</Link>
              <button onClick={() => { logout(); setMobileOpen(false); navigate('/') }} className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold">Log in</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="mt-1 rounded-xl bg-[#193b2e] px-3 py-3 text-center text-sm font-bold text-white">Join the circle ↗</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
