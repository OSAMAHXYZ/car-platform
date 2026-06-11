import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    api
      .me()
      .then((u) => {
        setUser(u)
        localStorage.setItem('user', JSON.stringify(u))
      })
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password) => {
    const { access_token } = await api.login(username, password)
    localStorage.setItem('token', access_token)
    const u = await api.me()
    setUser(u)
    localStorage.setItem('user', JSON.stringify(u))
    return u
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const canEdit = user?.role === 'showroom_controller'
  const canUpload = ['data_uploader', 'showroom_controller'].includes(user?.role)
  const isReadOnly = user?.role === 'dashboard_user'

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, canEdit, canUpload, isReadOnly }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
