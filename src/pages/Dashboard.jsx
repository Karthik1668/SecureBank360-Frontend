import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, CardContent, CircularProgress, Divider,
  IconButton, Snackbar, Stack, Tooltip, Typography,
} from '@mui/material'
import {
  AccountBalance, ArrowForward, ContentCopy, Notifications,
  ReceiptLong, SwapHoriz, Visibility, VisibilityOff,
} from '@mui/icons-material'
import { getMyAccount } from '../api/accounts'
import { getStatement } from '../api/transactions'
import { getMyLoans } from '../api/loans'
import { getNotifications } from '../api/notifications'
import { errorMessage } from '../api/axios'
import { maskAccount, money } from '../utils/format'
import ErrorAlert from '../components/ErrorAlert'
import TransactionTable from '../components/TransactionTable'

export default function Dashboard() {
  const navigate = useNavigate()
  const [account, setAccount] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loans, setLoans] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [hideBalance, setHideBalance] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copiedMsg, setCopiedMsg] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      // Load account first (statement needs accountNumber), in parallel with loans & notifications
      const [accRes, loansRes, notifRes] = await Promise.allSettled([
        getMyAccount(),
        getMyLoans(),
        getNotifications(),
      ])

      if (accRes.status === 'rejected') {
        throw accRes.reason
      }
      const myAccount = accRes.value
      setAccount(myAccount)

      if (loansRes.status === 'fulfilled') setLoans(loansRes.value || [])
      if (notifRes.status === 'fulfilled') {
        const list = notifRes.value || []
        setUnreadCount(list.filter((n) => !n.seen).length)
      }

      const stmt = await getStatement(myAccount.accountNumber)
      setTransactions((stmt || []).slice(0, 5))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  const id = setTimeout(() => { loadDashboard() }, 0)
  return () => clearTimeout(id)
}, [loadDashboard])

  function copyText(value, label) {
    navigator.clipboard.writeText(String(value))
    setCopiedMsg(`${label} copied to clipboard`)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return <ErrorAlert message={error} onRetry={loadDashboard} />
  }

  const pendingLoans = loans.filter((l) => l.status === 'PENDING').length

  return (
    <Stack spacing={3}>
      {/* Greeting */}
      <Box>
        <Typography variant="h5" sx={{ color: 'primary.main' }}>
          Welcome back, {account?.ownerName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Here is your SecureBank360 account overview.
        </Typography>
      </Box>

      {/* Top Row: Executive Account Card + Quick Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.5fr 1fr' }, gap: 3 }}>
        {/* Account Card */}
        <Card
          sx={{
            background: 'linear-gradient(135deg, #0E1F38 0%, #1F3A5F 62%, #254E82 100%)',
            color: 'white',
            border: 'none',
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="overline" sx={{ color: '#E8C574', fontWeight: 700, letterSpacing: 1.2 }}>
                {account?.accountType} ACCOUNT
              </Typography>
              <Tooltip title={hideBalance ? 'Show balance' : 'Hide balance'}>
                <IconButton size="small" onClick={() => setHideBalance(!hideBalance)} sx={{ color: 'rgba(255,255,255,0.85)' }}>
                  {hideBalance ? <Visibility /> : <VisibilityOff />}
                </IconButton>
              </Tooltip>
            </Stack>

            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
              Available Balance
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 800, mt: 0.5, mb: 3, fontVariantNumeric: 'tabular-nums', fontSize: { xs: '1.9rem', sm: '2.4rem' } }}>
              {hideBalance ? '₹ ••••••' : money(account?.balance)}
            </Typography>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.16)', mb: 2 }} />

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1.5}>
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.68)' }}>Account Number</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace', letterSpacing: 0.8 }}>
                    {maskAccount(account?.accountNumber)}
                  </Typography>
                  <Tooltip title="Copy full account number">
                    <IconButton size="small" onClick={() => copyText(account?.accountNumber, 'Account number')} sx={{ color: '#E8C574' }}>
                      <ContentCopy sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.68)' }}>UPI ID</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{account?.upiId}</Typography>
                  <Tooltip title="Copy UPI ID">
                    <IconButton size="small" onClick={() => copyText(account?.upiId, 'UPI ID')} sx={{ color: '#E8C574' }}>
                      <ContentCopy sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Quick Actions + Summary Cards */}
        <Stack spacing={2}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
                Quick Actions
              </Typography>
              <Stack direction="row" spacing={1.5}>
                <Button fullWidth variant="contained" startIcon={<SwapHoriz />} onClick={() => navigate('/transfer')}>
                  Transfer
                </Button>
                <Button fullWidth variant="outlined" startIcon={<AccountBalance />} onClick={() => navigate('/loans')}>
                  Apply Loan
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, flexGrow: 1 }}>
            <Card sx={{ cursor: 'pointer' }} onClick={() => navigate('/loans')}>
              <CardContent sx={{ p: 2.2 }}>
                <AccountBalance color="secondary" fontSize="small" />
                <Typography variant="h5" sx={{ color: 'primary.main', mt: 0.5 }}>{loans.length}</Typography>
                <Typography variant="caption" color="text.secondary">
                  Total Loans ({pendingLoans} pending)
                </Typography>
              </CardContent>
            </Card>
            <Card sx={{ cursor: 'pointer' }} onClick={() => navigate('/notifications')}>
              <CardContent sx={{ p: 2.2 }}>
                <Notifications color="secondary" fontSize="small" />
                <Typography variant="h5" sx={{ color: 'primary.main', mt: 0.5 }}>{unreadCount}</Typography>
                <Typography variant="caption" color="text.secondary">Unread Alerts</Typography>
              </CardContent>
            </Card>
          </Box>
        </Stack>
      </Box>

      {/* Recent Transactions Card */}
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <ReceiptLong color="primary" fontSize="small" />
              <Typography variant="h6" sx={{ color: 'primary.main' }}>Recent Transactions</Typography>
            </Stack>
            <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate('/statement')}>
              View Full Statement
            </Button>
          </Stack>
          <TransactionTable
            transactions={transactions}
            myAccountNumber={account?.accountNumber}
            emptyText="No transactions yet. Once you deposit or transfer funds, they will appear here."
          />
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(copiedMsg)}
        autoHideDuration={2200}
        onClose={() => setCopiedMsg('')}
        message={copiedMsg}
      />
    </Stack>
  )
}