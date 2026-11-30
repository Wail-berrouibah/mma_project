import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_KEY = 'kitabi_token'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable */
  }
}

export function clearToken() {
  setToken(null)
}

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      clearToken()
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export function extractError(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  )
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload)
  const token = data?.token || data?.data?.token
  if (token) setToken(token)
  return data
}

export async function login(payload) {
  const { data } = await api.post('/auth/login', payload)
  const token = data?.token || data?.data?.token
  if (token) setToken(token)
  return data
}

export async function getMe() {
  const { data } = await api.get('/auth/me')
  return data?.user || data?.data?.user || data
}

export async function logout() {
  try {
    await api.post('/auth/logout')
  } catch {
    /* ignore network errors, clear locally anyway */
  }
  clearToken()
}

export async function updateProfile(payload) {
  const { data } = await api.patch('/auth/me', payload)
  return data?.user || data?.data?.user || data
}

export async function changePassword(payload) {
  const { data } = await api.put('/auth/password', payload)
  const token = data?.token || data?.data?.token
  if (token) setToken(token)
  return data
}

export async function forgotPassword(payload) {
  const { data } = await api.post('/auth/forgot-password', payload)
  return data
}

export async function resetPassword(payload) {
  const { data } = await api.post('/auth/reset-password', payload)
  return data
}

export async function verifyEmail(payload) {
  const { data } = await api.post('/auth/verify-email', payload)
  return data
}

export async function resendVerification() {
  const { data } = await api.post('/auth/resend-verification')
  return data
}

export default api
