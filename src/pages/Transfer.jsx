import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert, Box, Button, Card, CardContent, CircularProgress, Divider,
  InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material'
import { CheckCircle, Lock, Pin, ReceiptLong, SwapHoriz } from '@mui/icons-material'
import { getMyAccount, setUpiPin as saveUpiPin } from '../api/accounts'
import { transferFunds } from '../api/transactions'
import { errorMessage } from '../api/axios'
import { dateTime, money } from '../utils/format'
import { validateAccountNumber, validateAmount } from '../utils/validators'
import ErrorAlert from '../components/ErrorAlert'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Transfer() {
  const navigate = useNavigate()
  const [account, setAccount] = useState(null)
  const [pageLoading, setPageLoading] = useState(true)
  const [pageError, setPageError] = useState('')

  // UPI PIN setup state
  const [showPinSetup, setShowPinSetup] = useState(false)
  const [loginPassword, setLoginPassword] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmNewPin, setConfirmNewPin] = useState('')
  const [pinSaving, setPinSaving] = useState(false)
  const [pinError, setPinError] = useState('')
  const [pinSuccess, setPinSuccess] = useState('')

  // Transfer form state
  const [payMode, setPayMode] = useState('account') // 'account' | 'upi'
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  // Confirm dialog + PIN verification
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [upiPin, setUpiPin] = useState('')
  const [upiPinError, setUpiPinError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [receipt, setReceipt] = useState(null)

  const loadAccount = useCallback(async () => {
    setPageLoading(true)
    setPageError('')
    try {
      const acc = await getMyAccount()
      setAccount(acc)
      if (!acc.upiPinSet) setShowPinSetup(true)
    } catch (err) {
      setPageError(errorMessage(err))
    } finally {
      setPageLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => { loadAccount() }, 0)
    return () => clearTimeout(id)
  }, [loadAccount])

  async function handleSavePin(e) {
    e.preventDefault()
    setPinError('')
    setPinSuccess('')

    if (!loginPassword) {
      setPinError('Enter your current login password to verify your identity')
      return
    }
    if (!/^\d{6}$/.test(newPin)) {
      setPinError('UPI PIN must be exactly 6 digits')
      return
    }
    if (newPin !== confirmNewPin) {
      setPinError('Both UPI PIN fields must match')
      return
    }

    setPinSaving(true)
    try {
      const updated = await saveUpiPin({ password: loginPassword, pin: newPin })
      setAccount(updated)
      setShowPinSetup(false)
      setLoginPassword('')
      setNewPin('')
      setConfirmNewPin('')
      setPinSuccess('6-digit UPI PIN saved! You can now send transfers securely.')
    } catch (err) {
      setPinError(errorMessage(err))
    } finally {
      setPinSaving(false)
    }
  }

  function handleReview(e) {
    e.preventDefault()
    setSubmitError('')

    const target = recipient.trim()
    let toErr = ''
    if (payMode === 'account') {
      toErr = validateAccountNumber(target)
      if (!toErr && target === account?.accountNumber) {
        toErr = 'You cannot transfer to your own account'
      }
    } else {
      if (!target) {
        toErr = 'UPI ID is required'
      } else if (!/^[a-zA-Z0-9._-]+@securebank360$/.test(target)) {
        toErr = 'Enter a valid @securebank360 UPI ID (e.g., name1234@securebank360)'
      } else if (target.toLowerCase() === account?.upiId?.toLowerCase()) {
        toErr = 'You cannot transfer to your own UPI ID'
      }
    }

    const amtErr = validateAmount(amount, { min: 0.01, max: 100000 })
    const descErr = description.length > 255 ? 'Note must be at most 255 characters' : ''

    if (toErr || amtErr || descErr) {
      setFieldErrors({ recipient: toErr, amount: amtErr, description: descErr })
      return
    }
    setFieldErrors({})
    setUpiPin('')
    setUpiPinError('')
    setConfirmOpen(true)
  }

  async function handleConfirm() {
    if (submitting) return
    if (!/^\d{6}$/.test(upiPin)) {
      setUpiPinError('Enter your 6-digit UPI PIN')
      return
    }

    setSubmitting(true)
    setUpiPinError('')
    setSubmitError('')
    try {
      const result = await transferFunds({
        fromAccountNumber: account.accountNumber,
        toAccountNumber: recipient.trim(),
        amount: Number(amount),
        description: description.trim(),
        upiPin,
      })
      setConfirmOpen(false)
      setReceipt(result)
      setRecipient('')
      setAmount('')
      setDescription('')
      setUpiPin('')
      loadAccount()
    } catch (err) {
      const msg = errorMessage(err)
      if (msg.toLowerCase().includes('pin')) {
        setUpiPinError(msg)
      } else {
        setConfirmOpen(false)
        setSubmitError(msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (pageLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (pageError) {
    return <ErrorAlert message={pageError} onRetry={loadAccount} />
  }

  if (showPinSetup || !account?.upiPinSet) {
    return (
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <Typography variant="h5" sx={{ color: 'primary.main', mb: 0.5 }}>
          {account?.upiPinSet ? 'Change Your UPI PIN' : 'Create Your 6-Digit UPI PIN'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          For your security, every fund transfer requires a 6-digit UPI PIN.
        </Typography>
        <ErrorAlert message={pinError} />
        <Card>
          <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
            <Box component="form" onSubmit={handleSavePin} noValidate>
              <Stack spacing={2.5}>
                <TextField
                  label="Current Login Password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <TextField
                  label="New 6-Digit UPI PIN"
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputProps={{ maxLength: 6, inputMode: 'numeric' }}
                  helperText="Numbers only (6 digits)"
                  required
                />
                <TextField
                  label="Confirm 6-Digit UPI PIN"
                  type="password"
                  value={confirmNewPin}
                  onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputProps={{ maxLength: 6, inputMode: 'numeric' }}
                  required
                />
                <Stack direction="row" spacing={1.5}>
                  {account?.upiPinSet && (
                    <Button variant="outlined" onClick={() => setShowPinSetup(false)} disabled={pinSaving}>
                      Cancel
                    </Button>
                  )}
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={pinSaving}
                    startIcon={pinSaving ? <CircularProgress size={16} color="inherit" /> : <Pin />}
                  >
                    {pinSaving ? 'Saving PIN...' : 'Save 6-Digit UPI PIN'}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Box>
    )
  }

  if (receipt) {
    return (
      <Card sx={{ maxWidth: 540, mx: 'auto' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
          <CheckCircle color="success" sx={{ fontSize: 56, mb: 1.5 }} />
          <Typography variant="h5" sx={{ color: 'primary.main', mb: 0.5 }}>Transfer Successful</Typography>
          <Typography variant="h4" sx={{ color: 'success.main', fontWeight: 800, mb: 3, fontVariantNumeric: 'tabular-nums' }}>
            {money(receipt.amount)}
          </Typography>
          <Stack spacing={1.2} sx={{ textAlign: 'left', bgcolor: '#F8FAFD', p: 2.5, borderRadius: 2, border: '1px solid #E3E8EF', mb: 3 }}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Reference ID</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>#{receipt.id}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">To Account</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{receipt.toAccountNumber}</Typography>
            </Stack>
            {receipt.description && (
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">Note</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{receipt.description}</Typography>
              </Stack>
            )}
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Date &amp; Time</Typography>
              <Typography variant="body2">{dateTime(receipt.timestamp)}</Typography>
            </Stack>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button fullWidth variant="outlined" startIcon={<ReceiptLong />} onClick={() => navigate('/statement')}>
              View Statement
            </Button>
            <Button fullWidth variant="contained" startIcon={<SwapHoriz />} onClick={() => setReceipt(null)}>
              New Transfer
            </Button>
          </Stack>
        </CardContent>
      </Card>
    )
  }

  return (
    <Box sx={{ maxWidth: 580, mx: 'auto' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
        <Typography variant="h5" sx={{ color: 'primary.main' }}>Transfer Funds</Typography>
        <Button size="small" startIcon={<Pin />} onClick={() => setShowPinSetup(true)}>
          Change UPI PIN
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Send up to ₹1,00,000 via Account Number or @securebank360 UPI ID.
      </Typography>

      {pinSuccess && <Alert severity="success" sx={{ mb: 2.5 }}>{pinSuccess}</Alert>}
      <ErrorAlert message={submitError} />

      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
          <ToggleButtonGroup
            value={payMode}
            exclusive
            fullWidth
            size="small"
            onChange={(_, val) => {
              if (!val) return
              setPayMode(val)
              setRecipient('')
              setFieldErrors({ ...fieldErrors, recipient: '' })
            }}
            sx={{ mb: 2.5 }}
          >
            <ToggleButton value="account">Account Number</ToggleButton>
            <ToggleButton value="upi">UPI ID (@securebank360)</ToggleButton>
          </ToggleButtonGroup>

          <Box component="form" onSubmit={handleReview} noValidate>
            <Stack spacing={2.5}>
              <TextField
                label="From Account (Your Account)"
                value={`${account?.accountNumber} — Available: ${money(account?.balance)}`}
                InputProps={{ readOnly: true }}
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#F8FAFD' } }}
              />
              <TextField
                label={payMode === 'account' ? 'To Account Number (10 digits)' : 'Recipient UPI ID'}
                placeholder={payMode === 'account' ? 'e.g., 4829103847' : 'e.g., karthik1234@securebank360'}
                value={recipient}
                onChange={(e) => { setRecipient(e.target.value); setFieldErrors({ ...fieldErrors, recipient: '' }) }}
                error={Boolean(fieldErrors.recipient)}
                helperText={fieldErrors.recipient}
                inputProps={payMode === 'account' ? { maxLength: 10 } : { maxLength: 80 }}
                required
              />
              <TextField
                label="Amount"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setFieldErrors({ ...fieldErrors, amount: '' }) }}
                error={Boolean(fieldErrors.amount)}
                helperText={fieldErrors.amount || 'Min ₹0.01 — Max ₹1,00,000.00'}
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
                placeholder="e.g., Rent, Family transfer"
              />
              <Button type="submit" variant="contained" size="large" startIcon={<SwapHoriz />} sx={{ py: 1.3 }}>
                Review Transfer
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Verify UPI PIN & Confirm"
        confirmText="Verify & Send"
        loading={submitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      >
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="body2" color="text.secondary">From Account</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{account?.accountNumber}</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="body2" color="text.secondary">{payMode === 'account' ? 'To Account' : 'To UPI ID'}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{recipient.trim()}</Typography>
          </Stack>
          <Divider />
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary">Amount</Typography>
            <Typography variant="h6" sx={{ color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}>{money(amount)}</Typography>
          </Stack>
          {description.trim() && (
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Note</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{description.trim()}</Typography>
            </Stack>
          )}
          <Divider />
          <TextField
            label="Enter 6-Digit UPI PIN"
            type="password"
            value={upiPin}
            onChange={(e) => { setUpiPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setUpiPinError('') }}
            error={Boolean(upiPinError)}
            helperText={upiPinError || 'Required to authorize this transfer'}
            inputProps={{ maxLength: 6, inputMode: 'numeric' }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Lock fontSize="small" /></InputAdornment> }}
            autoFocus
            required
          />
        </Stack>
      </ConfirmDialog>
    </Box>
  )
}