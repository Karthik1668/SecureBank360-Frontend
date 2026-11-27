import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress,
  Divider, Stack, TextField, Typography,
} from '@mui/material'
import { Lock, Pin, VerifiedUser } from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { changePassword, getMyAccount, setUpiPin } from '../api/accounts'
import { errorMessage } from '../api/axios'
import { dateTime } from '../utils/format'
import { validatePassword } from '../utils/validators'
import ErrorAlert from '../components/ErrorAlert'

export default function Profile() {
  const { user } = useAuth()
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Change login password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwdSaving, setPwdSaving] = useState(false)
  const [pwdError, setPwdError] = useState('')
  const [pwdSuccess, setPwdSuccess] = useState('')

  // Change/Set UPI PIN state
  const [pinPassword, setPinPassword] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinSaving, setPinSaving] = useState(false)
  const [pinError, setPinError] = useState('')
  const [pinSuccess, setPinSuccess] = useState('')

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const acc = await getMyAccount()
      setAccount(acc)
    } catch (err) {
      setLoadError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => { loadProfile() }, 0)
    return () => clearTimeout(id)
  }, [loadProfile])

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    setPwdError('')
    setPwdSuccess('')

    if (!currentPassword) {
      setPwdError('Current password is required')
      return
    }
    const pwdErr = validatePassword(newPassword)
    if (pwdErr) {
      setPwdError(pwdErr)
      return
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New password and confirmation do not match')
      return
    }

    setPwdSaving(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPwdSuccess('Login password updated successfully.')
    } catch (err) {
      setPwdError(errorMessage(err))
    } finally {
      setPwdSaving(false)
    }
  }

  async function handlePinSubmit(e) {
    e.preventDefault()
    setPinError('')
    setPinSuccess('')

    if (!pinPassword) {
      setPinError('Current login password is required')
      return
    }
    if (!/^\d{6}$/.test(newPin)) {
      setPinError('UPI PIN must be exactly 6 digits')
      return
    }
    if (newPin !== confirmPin) {
      setPinError('Both UPI PIN fields must match')
      return
    }

    setPinSaving(true)
    try {
      const updated = await setUpiPin({ password: pinPassword, pin: newPin })
      setAccount(updated)
      setPinPassword('')
      setNewPin('')
      setConfirmPin('')
      setPinSuccess('6-digit UPI PIN updated successfully.')
    } catch (err) {
      setPinError(errorMessage(err))
    } finally {
      setPinSaving(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" sx={{ color: 'primary.main' }}>My Profile &amp; Security</Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your account details, login password, and 6-digit UPI PIN.
        </Typography>
      </Box>

      <ErrorAlert message={loadError} onRetry={loadProfile} />

      {/* Account & Security Overview */}
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5} sx={{ mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ color: 'primary.main' }}>{user?.fullName}</Typography>
              <Typography variant="body2" color="text.secondary">{user?.email} &middot; {user?.phone}</Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Chip label={user?.role} color="primary" size="small" />
              <Chip
                icon={<VerifiedUser sx={{ fontSize: 16 }} />}
                label={account?.upiPinSet ? 'UPI PIN Active' : 'UPI PIN Not Set'}
                color={account?.upiPinSet ? 'success' : 'warning'}
                variant="outlined"
                size="small"
              />
            </Stack>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Account Number</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{account?.accountNumber}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">UPI ID</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{account?.upiId}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">Account Opened</Typography>
              <Typography variant="body2">{dateTime(account?.createdAt)}</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Security Forms Side-by-Side */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Change Login Password */}
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Lock color="primary" fontSize="small" />
              <Typography variant="h6" sx={{ color: 'primary.main' }}>Change Login Password</Typography>
            </Stack>
            {pwdSuccess && <Alert severity="success" sx={{ mb: 2 }}>{pwdSuccess}</Alert>}
            <ErrorAlert message={pwdError} />
            <Box component="form" onSubmit={handlePasswordSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
                <TextField
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  helperText="8 to 72 chars with at least 1 letter and 1 digit"
                  required
                />
                <TextField
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={pwdSaving}
                  startIcon={pwdSaving ? <CircularProgress size={16} color="inherit" /> : <Lock />}
                >
                  {pwdSaving ? 'Updating...' : 'Update Password'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        {/* Set / Change 6-Digit UPI PIN */}
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Pin color="primary" fontSize="small" />
              <Typography variant="h6" sx={{ color: 'primary.main' }}>
                {account?.upiPinSet ? 'Change 6-Digit UPI PIN' : 'Set 6-Digit UPI PIN'}
              </Typography>
            </Stack>
            {pinSuccess && <Alert severity="success" sx={{ mb: 2 }}>{pinSuccess}</Alert>}
            <ErrorAlert message={pinError} />
            <Box component="form" onSubmit={handlePinSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Current Login Password"
                  type="password"
                  value={pinPassword}
                  onChange={(e) => setPinPassword(e.target.value)}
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
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputProps={{ maxLength: 6, inputMode: 'numeric' }}
                  required
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={pinSaving}
                  startIcon={pinSaving ? <CircularProgress size={16} color="inherit" /> : <Pin />}
                >
                  {pinSaving ? 'Saving PIN...' : 'Save UPI PIN'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Stack>
  )
}