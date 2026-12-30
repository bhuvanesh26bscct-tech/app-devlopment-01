import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from './api'
import type { User } from './types'

interface AuthValue {
  user: User | null
  loading: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  clearError: () => void
}
const Context = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    authApi.session().then(({ user: sessionUser }) => { if (active) setUser(sessionUser) })
      .catch(() => { if (active) setUser(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null)
    try { setUser((await authApi.login(email, password)).user) }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in.'); throw e }
  }, [])
  const register = useCallback(async (name: string, email: string, password: string) => {
    setError(null)
    try { setUser((await authApi.register(name, email, password)).user) }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to register.'); throw e }
  }, [])
  const signOut = useCallback(async () => {
    setError(null)
    try { await authApi.logout(); setUser(null) }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign out.'); throw e }
  }, [])
  const clearError = useCallback(() => setError(null), [])
  const value = useMemo(() => ({ user, loading, error, signIn, register, signOut, clearError }), [user, loading, error, signIn, register, signOut, clearError])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useAuth() {
  const value = useContext(Context)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
