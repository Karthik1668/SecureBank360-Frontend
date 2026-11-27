import api from './axios'

// POST /api/transactions/transfer -> TransactionResponse
export const transferFunds = (payload) =>
  api.post('/transactions/transfer', payload).then((r) => r.data)

// GET /api/transactions/statement/{accountNumber} -> last 10 TransactionResponse items
export const getStatement = (accountNumber) =>
  api.get(`/transactions/statement/${accountNumber}`).then((r) => r.data)