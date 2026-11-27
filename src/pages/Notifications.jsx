import { useCallback, useEffect, useState } from 'react'
import {
  Box, Button, Card, CardContent, CircularProgress, Divider, Stack, Typography,
} from '@mui/material'
import { Done, NotificationsNone, Refresh } from '@mui/icons-material'
import { getNotifications, markNotificationSeen } from '../api/notifications'
import { errorMessage } from '../api/axios'
import { dateTime } from '../utils/format'
import ErrorAlert from '../components/ErrorAlert'

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await getNotifications()
      setItems(list || [])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  const id = setTimeout(() => { loadNotifications() }, 0)
  return () => clearTimeout(id)
}, [loadNotifications])

  async function handleMarkSeen(id) {
    try {
      await markNotificationSeen(id)
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, seen: true } : n)))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="h5" sx={{ color: 'primary.main' }}>Notifications</Typography>
          <Typography variant="body2" color="text.secondary">
            Account alerts for transfers, deposits, and loan updates.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={loadNotifications}>Refresh</Button>
      </Stack>

      <ErrorAlert message={error} onRetry={loadNotifications} />

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
          ) : items.length === 0 ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <NotificationsNone sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
              <Typography color="text.secondary">No notifications yet.</Typography>
            </Box>
          ) : (
            <Stack divider={<Divider />}>
              {items.map((n) => (
                <Stack
                  key={n.id}
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ sm: 'center' }}
                  spacing={1.5}
                  sx={{ py: 2 }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Box
                      sx={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        mt: 0.9,
                        flexShrink: 0,
                        bgcolor: n.seen ? 'transparent' : 'secondary.main',
                      }}
                    />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: n.seen ? 400 : 700 }}>
                        {n.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {n.type} &middot; {dateTime(n.createdAt)}
                      </Typography>
                    </Box>
                  </Stack>
                  {!n.seen && (
                    <Button size="small" variant="outlined" startIcon={<Done />} onClick={() => handleMarkSeen(n.id)}>
                      Mark as seen
                    </Button>
                  )}
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}