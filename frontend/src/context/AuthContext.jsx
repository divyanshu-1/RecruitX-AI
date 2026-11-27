import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hiresense_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('hiresense_token'))
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('hiresense_token')))

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null)
      setUser(null)
    }
    window.addEventListener('hiresense:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('hiresense:unauthorized', handleUnauthorized)
  }, [])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    let mounted = true
    authApi
      .me()
      .then((profile) => {
        if (!mounted) return
        const nextUser = {
          userId: profile.id,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          companyName: profile.hrProfile?.companyName || null,
        }
        setUser(nextUser)
        localStorage.setItem('hiresense_user', JSON.stringify(nextUser))
      })
      .catch(() => {
        if (!mounted) return
        localStorage.removeItem('hiresense_token')
        localStorage.removeItem('hiresense_user')
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [token])

  const saveSession = (authData) => {
    const nextUser = {
      userId: authData.userId,
      name: authData.name,
      email: authData.email,
      role: authData.role,
      companyName: authData.companyName || null,
    }
    localStorage.setItem('hiresense_token', authData.token)
    localStorage.setItem('hiresense_user', JSON.stringify(nextUser))
    setToken(authData.token)
    setUser(nextUser)
  }

  const login = async (credentials) => {
    const data = await authApi.login(credentials)
    saveSession(data)
    return data
  }

  const register = async (payload) => {
    const data = await authApi.register(payload)
    saveSession(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('hiresense_token')
    localStorage.removeItem('hiresense_user')
    setToken(null)
    setUser(null)
  }

  const refreshUser = async () => {
    const profile = await authApi.me()
    const nextUser = {
      userId: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      companyName: profile.hrProfile?.companyName || null,
    }
    setUser(nextUser)
    localStorage.setItem('hiresense_user', JSON.stringify(nextUser))
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
