import { createContext, useContext, useState } from 'react'
import { loginUser } from '../api/auth'

const AuthContext = createContext(null)

function loadSavedUser() {
  try {
    const token = localStorage.getItem('sb360_token')
    const raw = localStorage.getItem('sb360_user')
    if (!token || !raw) return null
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem('sb360_token')
    localStorage.removeItem('sb360_user')
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser)

  async function login(email, password) {
    const data = await loginUser({ email: email.trim(), password })
    localStorage.setItem('sb360_token', data.token)
    localStorage.setItem('sb360_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  function logout() {
    localStorage.removeItem('sb360_token')
    localStorage.removeItem('sb360_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === 'ADMIN' }}>
      {children}
    </AuthContext.Provider>
  )
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)