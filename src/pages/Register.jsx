import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert, Box, Button, Card, CardContent, CircularProgress,
  IconButton, InputAdornment, Link, Stack, TextField, Typography,
} from '@mui/material'
import { ArrowBack, PersonAdd, Visibility, VisibilityOff } from '@mui/icons-material'
import { registerUser } from '../api/auth'
import { errorMessage } from '../api/axios'
import { validateEmail, validatePassword, validatePhone } from '../utils/validators'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  function handleChange(field) {
    return (e) => {
      setForm({ ...form, [field]: e.target.value })
      setFieldErrors({ ...fieldErrors, [field]: '' })
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')

    const errors = {
      fullName: form.fullName.trim() ? '' : 'Full name is required',
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      password: validatePassword(form.password),
    }
    if (Object.values(errors).some(Boolean)) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      await registerUser({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })
      navigate('/login', { replace: true, state: { registered: true, email: form.email.trim() } })
    } catch (err) {
      setServerError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0E1F38 0%, #1F3A5F 60%, #254E82 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 460, borderRadius: 3, boxShadow: '0 22px 52px rgba(0,0,0,0.3)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              component="img"
              src="/logo.jpg"
              alt="SecureBank360"
              sx={{ height: 48, mx: 'auto', mb: 1.5, display: 'block', mixBlendMode: 'multiply' }}
            />
            <Typography variant="h5" sx={{ color: 'primary.main' }}>
              Open Your Savings Account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Get an instant account number &amp; @securebank360 UPI ID
            </Typography>
          </Box>

          {serverError && (
            <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
              <TextField
                label="Full Name"
                value={form.fullName}
                onChange={handleChange('fullName')}
                error={Boolean(fieldErrors.fullName)}
                helperText={fieldErrors.fullName}
                autoFocus
                required
              />
              <TextField
                label="Email Address"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
                required
              />
              <TextField
                label="Mobile Number (10 digits)"
                value={form.phone}
                onChange={handleChange('phone')}
                error={Boolean(fieldErrors.phone)}
                helperText={fieldErrors.phone || 'Must start with 6, 7, 8, or 9'}
                inputProps={{ maxLength: 10 }}
                required
              />
              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange('password')}
                error={Boolean(fieldErrors.password)}
                helperText={fieldErrors.password || '8 to 72 characters, with at least 1 letter and 1 digit'}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" aria-label="Toggle password">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PersonAdd />}
                sx={{ py: 1.3, mt: 0.5 }}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </Stack>
          </Box>

          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 3 }}>
            <Link component={RouterLink} to="/" underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.88rem' }}>
              <ArrowBack fontSize="small" /> Home
            </Link>
            <Typography variant="body2" color="text.secondary">
              Already registered?{' '}
              <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 700 }}>
                Sign In
              </Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}