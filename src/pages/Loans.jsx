import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, CircularProgress, InputAdornment,
  Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography,
} from '@mui/material'
import { AccountBalance } from '@mui/icons-material'
import { applyForLoan, getMyLoans } from '../api/loans'
import { errorMessage } from '../api/axios'
import { dateTime, money } from '../utils/format'
import { validateAmount } from '../utils/validators'
import ErrorAlert from '../components/ErrorAlert'
import StatusChip from '../components/StatusChip'

export default function Loans() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [amount, setAmount] = useState('')
  const [purpose, setPurpose] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const loadLoans = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const list = await getMyLoans()
      setLoans(list || [])
    } catch (err) {
      setLoadError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

 useEffect(() => {
  const id = setTimeout(() => { loadLoans() }, 0)
  return () => clearTimeout(id)
}, [loadLoans])

  async function handleApply(e) {
    e.preventDefault()
    setSubmitError('')
    setSuccessMsg('')

    const amtErr = validateAmount(amount, { min: 1, max: 1000000 })
    const purpErr = !purpose.trim()
      ? 'Purpose is required'
      : purpose.length > 255
        ? 'Purpose must be at most 255 characters'
        : ''

    if (amtErr || purpErr) {
      setFieldErrors({ amount: amtErr, purpose: purpErr })
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    try {
      await applyForLoan({ amount: Number(amount), purpose: purpose.trim() })
      setSuccessMsg('Loan application submitted! An admin will review your request shortly.')
      setAmount('')
      setPurpose('')
      loadLoans()
    } catch (err) {
      setSubmitError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" sx={{ color: 'primary.main' }}>Loans</Typography>
        <Typography variant="body2" color="text.secondary">
          Apply for a personal loan up to ₹10,00,000. You can have at most 3 pending loans at a time.
        </Typography>
      </Box>

      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography variant="h6" sx={{ color: 'primary.main', mb: 2 }}>Apply for a Loan</Typography>
          {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}
          <ErrorAlert message={submitError} />

          <Box component="form" onSubmit={handleApply} noValidate>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.6fr auto' }, gap: 2, alignItems: 'start' }}>
              <TextField
                label="Loan Amount"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setFieldErrors({ ...fieldErrors, amount: '' }) }}
                error={Boolean(fieldErrors.amount)}
                helperText={fieldErrors.amount || '₹1 to ₹10,00,000'}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                required
              />
              <TextField
                label="Purpose"
                value={purpose}
                onChange={(e) => { setPurpose(e.target.value); setFieldErrors({ ...fieldErrors, purpose: '' }) }}
                error={Boolean(fieldErrors.purpose)}
                helperText={fieldErrors.purpose || 'e.g., Home renovation, Education, Medical'}
                inputProps={{ maxLength: 255 }}
                required
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={submitting}
                startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <AccountBalance />}
                sx={{ height: 56, px: 3.5 }}
              >
                {submitting ? 'Submitting...' : 'Apply'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" sx={{ color: 'primary.main', mb: 2 }}>My Loan Applications</Typography>
          <ErrorAlert message={loadError} onRetry={loadLoans} />

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
              <CircularProgress />
            </Box>
          ) : loans.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              You haven&apos;t applied for any loans yet.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Applied Date</TableCell>
                    <TableCell>Purpose</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Decision Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loans.map((loan) => (
                    <TableRow key={loan.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{dateTime(loan.appliedAt)}</TableCell>
                      <TableCell>{loan.purpose}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                        {money(loan.amount)}
                      </TableCell>
                      <TableCell><StatusChip status={loan.status} /></TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{loan.approvedAt ? dateTime(loan.approvedAt) : '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}