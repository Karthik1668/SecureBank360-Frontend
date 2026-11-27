export function validateEmail(email) {
  if (!email?.trim()) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address'
  return ''
}

export function validatePassword(password) {
  if (!password) return 'Password is required'
  if (password.length < 8 || password.length > 72) return 'Password must be 8 to 72 characters'
  if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) return 'Password must include a letter and a digit'
  return ''
}

export function validatePhone(phone) {
  if (!phone?.trim()) return 'Phone number is required'
  if (!/^[6-9]\d{9}$/.test(phone.trim())) return 'Phone must be 10 digits starting with 6 to 9'
  return ''
}

export function validateAccountNumber(num) {
  if (!num?.trim()) return 'Account number is required'
  if (!/^\d{10}$/.test(num.trim())) return 'Account number must be exactly 10 digits'
  return ''
}

export function validateAmount(value, { min = 0.01, max = 100000 } = {}) {
  const text = String(value ?? '').trim()
  if (!text) return 'Amount is required'
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return 'Enter a valid amount (at most 2 decimal places)'
  const num = Number(text)
  if (num < min) return `Amount must be at least ₹${min}`
  if (num > max) return `Amount cannot exceed ₹${max.toLocaleString('en-IN')}`
  return ''
}import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// Attach JWT token from localStorage to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sb360_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle expired/invalid tokens on banking endpoints
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || ''
    const isAuthCall = url.includes('/auth/')
    const isNotificationCall = url.includes('/notifications')

    if (error.response?.status === 401 && !isAuthCall && !isNotificationCall) {
      localStorage.removeItem('sb360_token')
      localStorage.removeItem('sb360_user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export function errorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Make sure your Spring Boot backend is running.'
  return error.response.data?.message || 'Something went wrong. Please try again.'
}

export default api