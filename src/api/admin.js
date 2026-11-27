import api from './axios'

// POST /api/admin/accounts/{accountNumber}/deposit -> TransactionResponse (ADMIN only)
export const adminDeposit = (accountNumber, payload) =>
  api.post(`/admin/accounts/${accountNumber}/deposit`, payload).then((r) => r.data)