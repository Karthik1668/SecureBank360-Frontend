import { useCallback, useEffect, useState } from 'react'
import {
  Box, Button, Card, CardContent, CircularProgress, Snackbar, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material'
import { Check, Close, Refresh } from '@mui/icons-material'
import { approveLoan, getPendingLoans, rejectLoan } from '../../api/loans'
import { errorMessage } from '../../api/axios'
import { dateTime, money } from '../../utils/format'
import ErrorAlert from '../../components/ErrorAlert'
import ConfirmDialog from '../../components/ConfirmDialog'

export default function AdminLoans() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [selected, setSelected] = useState(null) // { loan, type: 'approve' | 'reject' }
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState('')

  const loadPending = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await getPendingLoans()
      setLoans(list || [])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  const id = setTimeout(() => { loadPending() }, 0)
  return () => clearTimeout(id)
}, [loadPending])

  async function handleConfirm() {
    if (!selected || submitting) return
    setSubmitting(true)
    setActionError('')
    try {
      if (selected.type === 'approve') {
        await approveLoan(selected.loan.id)
        setToast(`Loan #${selected.loan.id} approved and credited to ${selected.loan.applicantName}.`)
      } else {
        await rejectLoan(selected.loan.id)
        setToast(`Loan #${selected.loan.id} rejected.`)
      }
      setLoans((prev) => prev.filter((l) => l.id !== selected.loan.id))
      setSelected(null)
    } catch (err) {
      setSelected(null)
      setActionError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5}>
        <Box>
          <Typography variant="h5" sx={{ color: 'primary.main' }}>Admin — Pending Loan Requests</Typography>
          <Typography variant="body2" color="text.secondary">
            Review customer loan applications. Approving immediately credits the borrower&apos;s savings account.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={loadPending}>Refresh</Button>
      </Stack>

      <ErrorAlert message={error} onRetry={loadPending} />
      <ErrorAlert message={actionError} />

      <Card>
        <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
          ) : loans.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 5, textAlign: 'center' }}>
              No pending loan requests right now.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Applicant</TableCell>
                    <TableCell>Purpose</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Applied Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loans.map((loan) => (
                    <TableRow key={loan.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{loan.applicantName}</Typography>
                        <Typography variant="caption" color="text.secondary">{loan.applicantEmail}</Typography>
                      </TableCell>
                      <TableCell>{loan.purpose}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                        {money(loan.amount)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{dateTime(loan.appliedAt)}</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={<Check />}
                            onClick={() => setSelected({ loan, type: 'approve' })}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<Close />}
                            onClick={() => setSelected({ loan, type: 'reject' })}
                          >
                            Reject
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(selected)}
        title={selected?.type === 'approve' ? 'Approve & Disburse Loan?' : 'Reject Loan Application?'}
        confirmText={selected?.type === 'approve' ? 'Approve & Credit' : 'Reject Loan'}
        confirmColor={selected?.type === 'approve' ? 'success' : 'error'}
        loading={submitting}
        onCancel={() => setSelected(null)}
        onConfirm={handleConfirm}
      >
        {selected && (
          <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
            {selected.type === 'approve'
              ? `Approving will immediately pay ${money(selected.loan.amount)} into ${selected.loan.applicantName}'s savings account for "${selected.loan.purpose}".`
              : `Are you sure you want to reject ${selected.loan.applicantName}'s loan request for ${money(selected.loan.amount)}?`}
          </Typography>
        )}
      </ConfirmDialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast('')} message={toast} />
    </Stack>
  )
}