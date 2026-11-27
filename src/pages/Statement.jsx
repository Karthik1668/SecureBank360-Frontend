import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, CardContent, CircularProgress, InputAdornment,
  MenuItem, Stack, TextField, Typography,
} from '@mui/material'
import { Download, Print, Refresh, Search, SwapHoriz } from '@mui/icons-material'
import { getMyAccount } from '../api/accounts'
import { getStatement } from '../api/transactions'
import { errorMessage } from '../api/axios'
import { dateTime } from '../utils/format'
import ErrorAlert from '../components/ErrorAlert'
import TransactionTable from '../components/TransactionTable'

function csvSafe(value) {
  const str = String(value ?? '').replace(/"/g, '""')
  // Prevent Excel formula injection if a description starts with =, +, -, or @
  const prefixed = /^[=+\-@]/.test(str) ? `'${str}` : str
  return `"${prefixed}"`
}

export default function Statement() {
  const navigate = useNavigate()
  const [account, setAccount] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search & filter state
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const loadStatement = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const acc = await getMyAccount()
      setAccount(acc)
      const list = await getStatement(acc.accountNumber)
      setTransactions(list || [])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => { loadStatement() }, 0)
    return () => clearTimeout(id)
  }, [loadStatement])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions.filter((txn) => {
      if (typeFilter !== 'ALL' && txn.type !== typeFilter) return false
      if (statusFilter !== 'ALL' && txn.status !== statusFilter) return false
      if (!q) return true
      return (
        String(txn.id).includes(q) ||
        (txn.description || '').toLowerCase().includes(q) ||
        (txn.fromAccountNumber || '').includes(q) ||
        (txn.toAccountNumber || '').includes(q)
      )
    })
  }, [transactions, search, typeFilter, statusFilter])

  function handleDownloadCsv() {
    if (!filtered.length) return
    const headers = ['Reference ID', 'Date', 'Description', 'Type', 'Status', 'Direction', 'Amount (INR)', 'From Account', 'To Account']
    const rows = filtered.map((txn) => {
      const isDebit = Boolean(txn.fromAccountNumber) && txn.fromAccountNumber === account?.accountNumber
      return [
        txn.id,
        dateTime(txn.timestamp),
        txn.description || '',
        txn.type,
        txn.status,
        isDebit ? 'DEBIT' : 'CREDIT',
        Number(txn.amount).toFixed(2),
        txn.fromAccountNumber || 'BANK',
        txn.toAccountNumber || '',
      ].map(csvSafe).join(',')
    })

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `SecureBank360_Statement_${account?.accountNumber || 'account'}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={1.5}>
        <Box>
          <Typography variant="h5" sx={{ color: 'primary.main' }}>Mini Statement</Typography>
          <Typography variant="body2" color="text.secondary">
            Showing {filtered.length} of your last {transactions.length} transactions for account {account?.accountNumber}.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button variant="outlined" startIcon={<Download />} onClick={handleDownloadCsv} disabled={!filtered.length}>
            Download CSV
          </Button>
          <Button variant="outlined" startIcon={<Print />} onClick={() => window.print()} disabled={!filtered.length}>
            Print / PDF
          </Button>
          <Button variant="outlined" startIcon={<Refresh />} onClick={loadStatement}>Refresh</Button>
          <Button variant="contained" startIcon={<SwapHoriz />} onClick={() => navigate('/transfer')}>Transfer</Button>
        </Stack>
      </Stack>

      <ErrorAlert message={error} onRetry={loadStatement} />

      {/* Search & Filter Bar */}
      <Card>
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.6fr 1fr 1fr' }, gap: 2 }}>
            <TextField
              size="small"
              placeholder="Search description, account number, or ref ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              label="Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Types</MenuItem>
              <MenuItem value="TRANSFER">Transfer</MenuItem>
              <MenuItem value="DEPOSIT">Deposit / Loan</MenuItem>
            </TextField>
            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              <MenuItem value="SUCCESS">Success</MenuItem>
              <MenuItem value="FAILED">Failed</MenuItem>
            </TextField>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          <TransactionTable
            transactions={filtered}
            myAccountNumber={account?.accountNumber}
            emptyText={transactions.length ? 'No transactions match your search or filter.' : 'No transactions found on your account yet.'}
          />
        </CardContent>
      </Card>
    </Stack>
  )
}