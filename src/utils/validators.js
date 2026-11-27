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
}