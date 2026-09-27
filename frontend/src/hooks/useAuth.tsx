import React, { createContext, useContext, useEffect, useState } from 'react'
import type { AuthUser } from '../types'
import { authService, type LoginPayload, type RegisterPayload } from '../services/authService'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const STORAGE_KEY = 'wastematch_user'
const TOKEN_KEY = 'wastematch_token'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
    setLoading(false)
  }, [])

  function persist(authUser: AuthUser) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser))
    localStorage.setItem(TOKEN_KEY, authUser.token)
    setUser(authUser)
  }

  async function login(payload: LoginPayload) {
    const authUser = await authService.login(payload)
    persist(authUser)
  }

  async function register(payload: RegisterPayload) {
    const authUser = await authService.register(payload)
    persist(authUser)
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
