import api from './axios'

// POST /api/loans/apply -> LoanResponse
export const applyForLoan = (payload) => api.post('/loans/apply', payload).then((r) => r.data)

// GET /api/loans/loansByUser -> list of logged-in user's loans
export const getMyLoans = () => api.get('/loans/loansByUser').then((r) => r.data)

// GET /api/loans/pending -> list of PENDING loans (ADMIN only)
export const getPendingLoans = () => api.get('/loans/pending').then((r) => r.data)

// PUT /api/loans/approve/{loanId} -> updated LoanResponse (ADMIN only)
export const approveLoan = (loanId) => api.put(`/loans/approve/${loanId}`).then((r) => r.data)

// PUT /api/loans/reject/{loanId} -> updated LoanResponse (ADMIN only)
export const rejectLoan = (loanId) => api.put(`/loans/reject/${loanId}`).then((r) => r.data)