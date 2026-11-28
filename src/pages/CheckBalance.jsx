import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, CardContent, CircularProgress, Divider,
  InputAdornment, Stack, Typography,
} from '@mui/material'
import { AccountBalanceWallet, CheckCircle, Lock, SwapHoriz } from '@mui/icons-material'
import { checkBalance } from '../api/accounts'
import { errorMessage } from '../api/axios'
import { maskAccount, money } from '../utils/format'
import ErrorAlert from '../components/ErrorAlert'
import PasswordField from '../components/PasswordField'

export default function CheckBalance() {
  const navigate = useNavigate()
  const [upiPin, setUpiPin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!/^\d{6}$/.test(upiPin)) {
      setError('Enter your 6-digit UPI PIN')
      return
    }

    setLoading(true)
    try {
      const data = await checkBalance(upiPin)
      setResult(data)
      setUpiPin('')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto' }}>
      <Typography variant="h5" sx={{ color: 'primary.main', mb: 0.5 }}>Check Account Balance</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Enter your 6-digit UPI PIN to securely view your available balance.
      </Typography>

      <ErrorAlert message={error} />

      {result ? (
        <Card sx={{ textAlign: 'center' }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <CheckCircle color="success" sx={{ fontSize: 52, mb: 1.5 }} />
            <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: 1.1 }}>
              {result.accountType} ACCOUNT &middot; {maskAccount(result.accountNumber)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Available Balance
            </Typography>
            <Typography variant="h3" sx={{ color: 'primary.main', fontWeight: 800, mt: 0.5, mb: 3, fontVariantNumeric: 'tabular-nums' }}>
              {money(result.balance)}
            </Typography>

            <Divider sx={{ mb: 2.5 }} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button fullWidth variant="outlined" onClick={() => setResult(null)}>
                Hide Balance
              </Button>
              <Button fullWidth variant="contained" startIcon={<SwapHoriz />} onClick={() => navigate('/transfer')}>
                Transfer Funds
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.5}>
                <PasswordField
                  label="6-Digit UPI PIN"
                  value={upiPin}
                  onChange={(e) => { setUpiPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setError('') }}
                  inputProps={{ maxLength: 6, inputMode: 'numeric' }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Lock fontSize="small" /></InputAdornment> }}
                  helperText="Don't have a UPI PIN yet? Set it in Profile & Security."
                  autoFocus
                  required
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AccountBalanceWallet />}
                  sx={{ py: 1.3 }}
                >
                  {loading ? 'Verifying PIN...' : 'Verify PIN & View Balance'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}