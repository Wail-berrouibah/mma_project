import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  changePassword as changePasswordRequest,
  clearToken,
  getMe,
  getToken,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  resendVerification as resendVerificationRequest,
  setToken,
  updateProfile as updateProfileRequest,
  verifyEmail as verifyEmailRequest,
} from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    if (!getToken()) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const profile = await getMe()
      setUser(profile)
      return profile
    } catch {
      clearToken()
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials)
    const profile = data?.user || data?.data?.user || null
    setUser(profile)
    return data
  }, [])

  const register = useCallback(async (payload) => {
    const data = await registerRequest(payload)
    const token = data?.token || data?.data?.token
    if (token) {
      setToken(token)
      const profile = data?.user || data?.data?.user || null
      setUser(profile)
      if (!profile) await loadUser()
    }
    return data
  }, [loadUser])

  const logout = useCallback(async () => {
    await logoutRequest()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const data = await updateProfileRequest(payload)
    const profile = data?.user || data?.data?.user || data
    if (profile) setUser(profile)
    return data
  }, [])

  const changePassword = useCallback(async (payload) => {
    const data = await changePasswordRequest(payload)
    const token = data?.token || data?.data?.token
    if (token) setToken(token)
    const profile = data?.user || data?.data?.user || null
    if (profile) setUser(profile)
    return data
  }, [])

  const verifyEmail = useCallback(async (token) => {
    const data = await verifyEmailRequest({ token })
    const profile = data?.user || data?.data?.user || null
    setUser((prev) => (prev && profile && prev.id === profile.id ? profile : prev))
    return data
  }, [])

  const resendVerification = useCallback(async () => {
    const data = await resendVerificationRequest()
    await loadUser()
    return data
  }, [loadUser])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      emailVerified: Boolean(user?.emailVerified),
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      verifyEmail,
      resendVerification,
      refreshUser: loadUser,
      setUser,
    }),
    [
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      verifyEmail,
      resendVerification,
      loadUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
