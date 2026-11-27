import { useNavigate } from 'react-router-dom'
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import { Home } from '@mui/icons-material'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ maxWidth: 420, width: '100%', textAlign: 'center' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h2" sx={{ color: 'primary.main', fontWeight: 800 }}>404</Typography>
          <Typography variant="h6" sx={{ mt: 1, mb: 1 }}>Page Not Found</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button variant="outlined" onClick={() => navigate('/dashboard')}>Dashboard</Button>
            <Button variant="contained" startIcon={<Home />} onClick={() => navigate('/')}>Homepage</Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}