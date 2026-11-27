import { useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, InputAdornment, Stack, TextField, Typography,
} from '@mui/material'
import { Savings } from '@mui/icons-material'
import { adminDeposit } from '../../api/admin'
import { errorMessage } from '../../api/axios'
import { money } from '../../utils/format'
import { validateAccountNumber, validateAmount } from '../../utils/validators'
import ErrorAlert from '../../components/ErrorAlert'
import ConfirmDialog from '../../components/ConfirmDialog'

export default function AdminDeposit() {
  const [accountNumber, setAccountNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  function handleReview(e) {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    const accErr = validateAccountNumber(accountNumber)
    const amtErr = validateAmount(amount, { min: 0.01, max: 1000000 })
    const descErr = description.length > 255 ? 'Note must be at most 255 characters' : ''

    if (accErr || amtErr || descErr) {
      setFieldErrors({ accountNumber: accErr, amount: amtErr, description: descErr })
      return
    }
    setFieldErrors({})
    setConfirmOpen(true)
  }

  async function handleConfirm() {
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      const txn = await adminDeposit(accountNumber.trim(), {
        amount: Number(amount),
        description: description.trim(),
      })
      setConfirmOpen(false)
      setSuccessMsg(`Deposited ${money(txn.amount)} into account ${accountNumber.trim()} (Transaction #${txn.id}).`)
      setAccountNumber('')
      setAmount('')
      setDescription('')
    } catch (err) {
      setConfirmOpen(false)
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto' }}>
      <Typography variant="h5" sx={{ color: 'primary.main', mb: 0.5 }}>Admin — Deposit Funds</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Credit up to ₹10,00,000 directly into a customer&apos;s savings account.
      </Typography>

      {successMsg && <Alert severity="success" sx={{ mb: 2.5 }}>{successMsg}</Alert>}
      <ErrorAlert message={error} />

      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
          <Box component="form" onSubmit={handleReview} noValidate>
            <Stack spacing={2.5}>
              <TextField
                label="Customer Account Number (10 digits)"
                value={accountNumber}
                onChange={(e) => { setAccountNumber(e.target.value); setFieldErrors({ ...fieldErrors, accountNumber: '' }) }}
                error={Boolean(fieldErrors.accountNumber)}
                helperText={fieldErrors.accountNumber}
                inputProps={{ maxLength: 10 }}
                required
              />
              <TextField
                label="Deposit Amount"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setFieldErrors({ ...fieldErrors, amount: '' }) }}
                error={Boolean(fieldErrors.amount)}
                helperText={fieldErrors.amount || 'Min ₹0.01 — Max ₹10,00,000.00'}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                required
              />
              <TextField
                label="Note (Optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                error={Boolean(fieldErrors.description)}
                helperText={fieldErrors.description}
                inputProps={{ maxLength: 255 }}
                placeholder="e.g., Cash deposit at branch"
              />
              <Button type="submit" variant="contained" size="large" startIcon={<Savings />} sx={{ py: 1.3 }}>
                Review Deposit
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Admin Deposit"
        confirmText="Confirm Deposit"
        loading={submitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      >
        <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
          Deposit <strong>{money(amount)}</strong> into account <strong>{accountNumber.trim()}</strong>?
        </Typography>
      </ConfirmDialog>
    </Box>
  )
}