import api from './axios'

// GET /api/accounts/me -> logged-in user's account metadata
export const getMyAccount = () => api.get('/accounts/me').then((r) => r.data)

// POST /api/accounts/balance -> sends { upiPin }, verifies PIN on backend, returns { balance, accountNumber, accountType, upiId }
export const checkBalance = (upiPin) => api.post('/accounts/balance', { upiPin }).then((r) => r.data)

// GET /api/accounts/{accountNumber} -> specific account details (owner or ADMIN)
export const getAccountByNumber = (accountNumber) =>
  api.get(`/accounts/${accountNumber}`).then((r) => r.data)

// PUT /api/accounts/upi-pin -> create or update 6-digit UPI PIN
export const setUpiPin = (payload) => api.put('/accounts/upi-pin', payload).then((r) => r.data)

// PUT /api/accounts/password -> update login password
export const changePassword = (payload) => api.put('/accounts/password', payload).then((r) => r.data)