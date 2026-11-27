import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AppBar, Avatar, Badge, Box, Chip, Container, Divider, Drawer, IconButton,
  List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem,
  Stack, Toolbar, Tooltip, Typography,
} from '@mui/material'
import {
  AccountBalance, AdminPanelSettings, Close, Dashboard, GppGood,
  Home as HomeIcon, Logout, Menu as MenuIcon, Notifications,
  Person, ReceiptLong, Savings, SwapHoriz,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { getUnreadCount } from '../api/notifications'

const DRAWER_WIDTH = 264

const menuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <Dashboard fontSize="small" /> },
  { label: 'Transfer Funds', path: '/transfer', icon: <SwapHoriz fontSize="small" /> },
  { label: 'Mini Statement', path: '/statement', icon: <ReceiptLong fontSize="small" /> },
  { label: 'Loans', path: '/loans', icon: <AccountBalance fontSize="small" /> },
  { label: 'Notifications', path: '/notifications', icon: <Notifications fontSize="small" /> },
  { label: 'Profile & Security', path: '/profile', icon: <Person fontSize="small" /> },
]

const adminItems = [
  { label: 'Loan Requests', path: '/admin/loans', icon: <AdminPanelSettings fontSize="small" /> },
  { label: 'Admin Deposit', path: '/admin/deposit', icon: <Savings fontSize="small" /> },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountAnchor, setAccountAnchor] = useState(null)
  const [unread, setUnread] = useState(0)
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const allItems = [...menuItems, ...adminItems]
  const current = allItems.find((item) => item.path === location.pathname)
  const pageTitle = current ? current.label : 'SecureBank360'

  useEffect(() => {
    document.title = `${pageTitle} | SecureBank360`
  }, [pageTitle])

  // Auto-logout after 15 minutes of inactivity
  useEffect(() => {
    const IDLE_MS = 15 * 60 * 1000
    let timer = setTimeout(() => {
      logout()
      navigate('/login', { replace: true, state: { idleLogout: true } })
    }, IDLE_MS)

    const resetTimer = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        logout()
        navigate('/login', { replace: true, state: { idleLogout: true } })
      }, IDLE_MS)
    }

    const events = ['mousemove', 'keydown', 'click', 'scroll']
    events.forEach((ev) => window.addEventListener(ev, resetTimer))
    return () => {
      clearTimeout(timer)
      events.forEach((ev) => window.removeEventListener(ev, resetTimer))
    }
  }, [logout, navigate])

  // Poll unread notifications every 30s (skips quietly if port 8082 is offline or tab is hidden)
  useEffect(() => {
    let active = true
    async function fetchUnread() {
      if (document.hidden) return
      try {
        const res = await getUnreadCount()
        if (active) setUnread(res?.unread || 0)
      } catch {
        // optional notification service offline
      }
    }
    fetchUnread()
    const id = setInterval(fetchUnread, 30000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [])

  function renderNavList(items) {
    return items.map((item) => {
      const active = location.pathname === item.path
      return (
        <ListItemButton
          key={item.path}
          selected={active}
          onClick={() => {
            navigate(item.path)
            setMenuOpen(false)
          }}
          sx={{
            borderRadius: 1.5,
            mb: 0.5,
            px: 1.5,
            py: 1.1,
            color: active ? '#FFFFFF' : 'rgba(255,255,255,0.75)',
            borderLeft: active ? '3px solid #D4A843' : '3px solid transparent',
            bgcolor: active ? 'rgba(255,255,255,0.12) !important' : 'transparent',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: '#FFFFFF' },
          }}
        >
          <ListItemIcon sx={{ color: active ? '#E8C574' : 'rgba(255,255,255,0.68)', minWidth: 36 }}>
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.label}
            primaryTypographyProps={{ fontSize: '0.92rem', fontWeight: active ? 700 : 500 }}
          />
        </ListItemButton>
      )
    })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="fixed" elevation={0} sx={{ bgcolor: '#FFFFFF', color: 'text.primary', borderBottom: '1px solid #E3E8EF' }}>
        <Toolbar sx={{ minHeight: 68 }}>
          <Tooltip title="Open Menu">
            <IconButton
              edge="start"
              onClick={() => setMenuOpen(true)}
              sx={{ mr: 1.5, color: 'primary.main', border: '1px solid #E3E8EF', borderRadius: 2 }}
              aria-label="Open menu"
            >
              <MenuIcon />
            </IconButton>
          </Tooltip>

          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ color: 'primary.main', lineHeight: 1.2 }}>{pageTitle}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              SecureBank360 Online Banking
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Homepage">
              <IconButton onClick={() => navigate('/')} aria-label="Homepage">
                <HomeIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Notifications">
              <IconButton onClick={() => navigate('/notifications')} aria-label="Notifications">
                <Badge badgeContent={unread} color="secondary">
                  <Notifications fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>
            <Chip
              avatar={<Avatar sx={{ bgcolor: 'primary.main', color: 'white', fontSize: 13 }}>{user?.fullName?.[0]?.toUpperCase() || 'U'}</Avatar>}
              label={user?.fullName || 'Account'}
              variant="outlined"
              onClick={(e) => setAccountAnchor(e.currentTarget)}
              sx={{ borderColor: '#D8E2EF', cursor: 'pointer', fontWeight: 600 }}
            />
            <Menu
              anchorEl={accountAnchor}
              open={Boolean(accountAnchor)}
              onClose={() => setAccountAnchor(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <MenuItem disabled>
                <Stack>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{user?.fullName}</Typography>
                  <Typography variant="caption">{user?.role}</Typography>
                </Stack>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { setAccountAnchor(null); navigate('/dashboard') }}>My Dashboard</MenuItem>
              <MenuItem onClick={() => { setAccountAnchor(null); navigate('/profile') }}>Profile &amp; Security</MenuItem>
              <MenuItem onClick={() => { setAccountAnchor(null); logout(); navigate('/login') }} sx={{ color: 'error.main' }}>
                <Logout fontSize="small" sx={{ mr: 1 }} /> Sign Out
              </MenuItem>
            </Menu>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' } }}
      >
        <Box sx={{ height: '100%', background: 'linear-gradient(180deg, #0B192E 0%, #1F3A5F 100%)', color: 'white', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2.2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                SecureBank<Box component="span" sx={{ color: '#E8C574' }}>360</Box>
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', letterSpacing: 1.1, fontWeight: 600 }}>
                {isAdmin ? 'ADMIN & BANKING' : 'PERSONAL NETBANKING'}
              </Typography>
            </Box>
            <IconButton onClick={() => setMenuOpen(false)} sx={{ color: 'rgba(255,255,255,0.8)' }} aria-label="Close menu">
              <Close fontSize="small" />
            </IconButton>
          </Stack>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

          <Box sx={{ px: 1.5, py: 2, flexGrow: 1, overflowY: 'auto' }}>
            <Typography variant="caption" sx={{ px: 1.5, color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: 1 }}>
              MENU
            </Typography>
            <List sx={{ mt: 0.5 }}>{renderNavList(menuItems)}</List>

            {isAdmin && (
              <>
                <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.1)' }} />
                <Typography variant="caption" sx={{ px: 1.5, color: '#E8C574', fontWeight: 700, letterSpacing: 1 }}>
                  ADMIN
                </Typography>
                <List sx={{ mt: 0.5 }}>{renderNavList(adminItems)}</List>
              </>
            )}
          </Box>

          <Box sx={{ p: 2 }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <GppGood sx={{ fontSize: 18, color: '#E8C574' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                  Protected Session
                </Typography>
              </Stack>
              <Typography variant="caption" sx={{ display: 'block', mt: 0.4, color: 'rgba(255,255,255,0.55)', fontSize: '0.72rem' }}>
                Auto-logout after 15 min idle
              </Typography>
            </Box>
          </Box>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, pt: 11, pb: 4 }}>
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>
    </Box>
  )
}