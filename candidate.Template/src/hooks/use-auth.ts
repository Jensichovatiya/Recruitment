import { useEffect, useState, useCallback } from 'react'
import { auth, type AuthUser } from '@/lib/auth'

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => auth.get())

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === 'auth') setUser(auth.get())
    }
    function onAuthChange() {
      setUser(auth.get())
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('auth-changed', onAuthChange)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('auth-changed', onAuthChange)
    }
  }, [])

  const login = useCallback((u: AuthUser) => {
    auth.set(u)
    setUser(u)
    window.dispatchEvent(new Event('auth-changed'))
  }, [])

  const logout = useCallback(() => {
    auth.clear()
    setUser(null)
    window.dispatchEvent(new Event('auth-changed'))
  }, [])

  return {
    user,
    isAuthenticated: !!user && !!(user.token || user.accessToken),
    login,
    logout,
    hasPermission: (p: string) => auth.hasPermission(p),
  }
}

