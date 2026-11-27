import api from './axios'

// GET /api/accounts/me -> returns the logged-in user's account details (balance, accountNumber, upiId, upiPinSet)
export const getMyAccount = () => api.get('/accounts/me').then((r) => r.data)

// GET /api/accounts/{accountNumber} -> returns account details for a specific 10-digit account (owner or ADMIN only)
export const getAccountByNumber = (accountNumber) =>
  api.get(`/accounts/${accountNumber}`).then((r) => r.data)

// PUT /api/accounts/upi-pin -> sends { password, pin } to create or update the 6-digit UPI PIN, returns updated AccountResponse
export const setUpiPin = (payload) => api.put('/accounts/upi-pin', payload).then((r) => r.data)

// PUT /api/accounts/password -> sends { currentPassword, newPassword } to update the login password, returns { message }
export const changePassword = (payload) => api.put('/accounts/password', payload).then((r) => r.data)