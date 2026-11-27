import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AppBar, Box, Button, ButtonBase, Card, CardContent, Chip, Container,
  Divider, Link, List, ListItemButton, Slider, Stack, Toolbar, Typography,
} from '@mui/material'
import {
  AccountBalance, ArrowForward, Calculate, CreditScore, GppGood,
  Lock, NotificationsActive, ReceiptLong, Savings,
  SupportAgent, SwapHoriz, VerifiedUser,
} from '@mui/icons-material'

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const products = [
  {
    icon: <Savings sx={{ fontSize: 30, color: '#2F6DB5' }} />,
    tag: 'INSTANT ACCOUNT',
    title: 'Digital Savings Account',
    desc: 'Open your account online in minutes and receive your 10-digit account number and @securebank360 UPI ID immediately.',
    cta: 'Open Account',
    path: '/register',
    requiresAuth: false,
  },
  {
    icon: <SwapHoriz sx={{ fontSize: 30, color: '#2F6DB5' }} />,
    tag: 'UP TO ₹1,00,000',
    title: 'Instant Fund Transfers',
    desc: 'Send money anytime with a review-before-pay confirmation screen and instant reference receipts.',
    cta: 'Send Money',
    path: '/transfer',
    requiresAuth: true,
  },
  {
    icon: <ReceiptLong sx={{ fontSize: 30, color: '#2F6DB5' }} />,
    tag: 'REAL-TIME TRACKING',
    title: 'Smart Mini Statements',
    desc: 'Track every credit, debit, deposit, and loan payout formatted clearly in INR with live status badges.',
    cta: 'View Statement',
    path: '/statement',
    requiresAuth: true,
  },
  {
    icon: <CreditScore sx={{ fontSize: 30, color: '#2F6DB5' }} />,
    tag: 'UP TO ₹10,00,000',
    title: 'Quick Personal Loans',
    desc: 'Apply online with zero paperwork, track live approval status, and receive direct credit to your savings account.',
    cta: 'Apply for Loan',
    path: '/loans',
    requiresAuth: true,
  },
]

const steps = [
  { num: '01', title: 'Register in 60 Seconds', desc: 'Enter your name, email, and mobile number—no branch visit or paperwork required.' },
  { num: '02', title: 'Get Account & UPI ID', desc: 'Your 10-digit savings account number and @securebank360 UPI ID activate automatically.' },
  { num: '03', title: 'Transfer, Track & Borrow', desc: 'Send funds, download statements, and manage loans from one secure NetBanking portal.' },
]

const quickActions = [
  { label: 'Transfer Funds', sub: 'Up to ₹1,00,000 per transfer', path: '/transfer', icon: <SwapHoriz fontSize="small" color="secondary" /> },
  { label: 'Mini Statement', sub: 'View your recent transactions', path: '/statement', icon: <ReceiptLong fontSize="small" color="secondary" /> },
  { label: 'Apply for a Loan', sub: 'Up to ₹10,00,000 direct credit', path: '/loans', icon: <AccountBalance fontSize="small" color="secondary" /> },
]

export default function Home() {
  const navigate = useNavigate()
  const isLoggedIn = Boolean(localStorage.getItem('sb360_token'))

  // Interactive Loan EMI Estimator state
  const [loanAmount, setLoanAmount] = useState(200000)
  const [tenureMonths, setTenureMonths] = useState(24)
  const [annualRate, setAnnualRate] = useState(10.5)

  const emiSummary = useMemo(() => {
    const monthlyRate = annualRate / 12 / 100
    const factor = Math.pow(1 + monthlyRate, tenureMonths)
    const emi = (loanAmount * monthlyRate * factor) / (factor - 1)
    const totalPayable = emi * tenureMonths
    const totalInterest = totalPayable - loanAmount
    return {
      emi: Math.round(emi),
      totalInterest: Math.round(totalInterest),
      totalPayable: Math.round(totalPayable),
    }
  }, [loanAmount, tenureMonths, annualRate])

  // Routes protected actions to /login with return path if logged out
  function goProtected(targetPath) {
    if (isLoggedIn) {
      navigate(targetPath)
    } else {
      navigate('/login', { state: { from: targetPath } })
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F4F6F9', display: 'flex', flexDirection: 'column' }}>
      {/* Top Banking Utility Strip */}
      <Box sx={{ bgcolor: '#0B192E', color: 'rgba(255,255,255,0.82)', py: 0.75 }}>
        <Container maxWidth="lg">
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.82)', letterSpacing: 0.3 }}>
              24&times;7 Digital NetBanking &nbsp;&middot;&nbsp; Instant Savings Account &nbsp;&middot;&nbsp; Zero Paperwork
            </Typography>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <SupportAgent sx={{ fontSize: 15, color: '#E8C574' }} />
              <Typography variant="caption" sx={{ color: '#E8C574', fontWeight: 600 }}>
                24&times;7 Customer Care &middot; TRUSTED. SECURE. ALWAYS.
              </Typography>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* Main White Sticky Navigation Bar */}
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#FFFFFF', borderBottom: '1px solid #E3E8EF' }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', py: 0.5 }}>
            <ButtonBase
              onClick={() => navigate('/')}
              aria-label="SecureBank360 Home"
              sx={{ borderRadius: 1, p: 0.5 }}
            >
              <Box
                component="img"
                src="/logo.jpg"
                alt="SecureBank360"
                sx={{
                  height: { xs: 38, sm: 48 },
                  display: 'block',
                  objectFit: 'contain',
                  mixBlendMode: 'multiply', // blends off-white logo background seamlessly into pure white navbar
                }}
              />
            </ButtonBase>

            <Stack direction="row" spacing={2.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
              <Button color="inherit" href="#products" sx={{ color: '#1F3A5F', fontWeight: 600 }}>Products</Button>
              <Button color="inherit" href="#calculator" sx={{ color: '#1F3A5F', fontWeight: 600 }}>EMI Calculator</Button>
              <Button color="inherit" href="#how-it-works" sx={{ color: '#1F3A5F', fontWeight: 600 }}>How It Works</Button>
              <Button color="inherit" href="#security" sx={{ color: '#1F3A5F', fontWeight: 600 }}>Security</Button>
            </Stack>

            <Stack direction="row" spacing={1.5}>
              {isLoggedIn ? (
                <Button variant="contained" color="primary" onClick={() => navigate('/dashboard')} endIcon={<ArrowForward />}>
                  Go to Dashboard
                </Button>
              ) : (
                <>
                  <Button variant="outlined" color="primary" onClick={() => navigate('/login')} sx={{ px: { xs: 2, sm: 2.5 } }}>
                    Login
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => navigate('/register')}
                    sx={{ px: 2.5, display: { xs: 'none', sm: 'inline-flex' } }}
                  >
                    Open Account
                  </Button>
                </>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Premium Split Hero */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0E1F38 0%, #1F3A5F 58%, #254E82 100%)',
          color: 'white',
          py: { xs: 6, md: 8.5 },
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.18fr 0.82fr' },
              gap: { xs: 4, md: 6 },
              alignItems: 'center',
            }}
          >
            {/* Left Value Proposition */}
            <Box>
              <Chip
                icon={<VerifiedUser sx={{ color: '#E8C574 !important', fontSize: 16 }} />}
                label="PERSONAL DIGITAL BANKING"
                size="small"
                sx={{
                  bgcolor: 'rgba(232, 197, 116, 0.14)',
                  color: '#E8C574',
                  fontWeight: 700,
                  letterSpacing: 0.9,
                  mb: 2.5,
                  border: '1px solid rgba(232, 197, 116, 0.32)',
                }}
              />
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '2.95rem' },
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em',
                  mb: 2.5,
                }}
              >
                Banking Designed Around Your Everyday Life.
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.84)', fontSize: { xs: '1rem', md: '1.08rem' }, lineHeight: 1.65, mb: 4, maxWidth: 540 }}>
                Open a digital savings account in minutes, send money seamlessly, monitor every rupee in real time, and apply for personal loans—all from one dependable banking portal.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 5 }}>
                <Button
                  size="large"
                  variant="contained"
                  onClick={() => navigate(isLoggedIn ? '/dashboard' : '/register')}
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: '#D4A843',
                    color: '#0E1F38',
                    fontWeight: 700,
                    px: 3.5,
                    py: 1.4,
                    '&:hover': { bgcolor: '#E2BA5B' },
                  }}
                >
                  {isLoggedIn ? 'Open My Dashboard' : 'Open Savings Account'}
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  href="#calculator"
                  startIcon={<Calculate />}
                  sx={{
                    px: 3,
                    py: 1.4,
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.42)',
                    '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                >
                  Calculate Loan EMI
                </Button>
              </Stack>

              {/* Key Customer Highlights — responsive for 360px screens */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: { xs: 1.5, sm: 2.5 },
                  pt: 3,
                  borderTop: '1px solid rgba(255,255,255,0.16)',
                  maxWidth: 540,
                }}
              >
                <Box>
                  <Typography sx={{ color: '#E8C574', fontWeight: 800, fontSize: { xs: '1.02rem', sm: '1.25rem' }, whiteSpace: 'nowrap' }}>
                    Instant
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>Account &amp; UPI ID</Typography>
                </Box>
                <Box>
                  <Typography sx={{ color: '#E8C574', fontWeight: 800, fontSize: { xs: '1.02rem', sm: '1.25rem' }, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    ₹1,00,000
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>Per-Transfer Limit</Typography>
                </Box>
                <Box>
                  <Typography sx={{ color: '#E8C574', fontWeight: 800, fontSize: { xs: '1.02rem', sm: '1.25rem' }, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    ₹10,00,000
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>Online Loan Limit</Typography>
                </Box>
              </Box>
            </Box>

            {/* Right NetBanking Portal Card (Single focused CTA + Accessible Quick Access) */}
            <Card
              sx={{
                bgcolor: '#FFFFFF',
                borderRadius: 3,
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 22px 52px rgba(0,0,0,0.28)',
              }}
            >
              <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 800 }}>
                    Welcome to NetBanking
                  </Typography>
                  <Chip label="Personal" size="small" color="secondary" sx={{ fontWeight: 600 }} />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                  {isLoggedIn
                    ? 'You are signed in. Jump straight to your dashboard or quick actions below.'
                    : 'Sign in securely to check your balance, send money, or manage loans.'}
                </Typography>

                <Button
                  fullWidth
                  size="large"
                  variant="contained"
                  color="primary"
                  startIcon={<Lock />}
                  onClick={() => navigate(isLoggedIn ? '/dashboard' : '/login')}
                  sx={{ py: 1.35, fontSize: '0.98rem', mb: 1.5 }}
                >
                  {isLoggedIn ? 'Go to My Dashboard' : 'Sign In to NetBanking'}
                </Button>

                {!isLoggedIn && (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mb: 2 }}>
                    New to SecureBank360?{' '}
                    <Link
                      component="button"
                      type="button"
                      underline="hover"
                      onClick={() => navigate('/register')}
                      sx={{ fontWeight: 700, color: 'secondary.main', verticalAlign: 'baseline' }}
                    >
                      Register in 60 seconds
                    </Link>
                  </Typography>
                )}

                <Divider sx={{ my: 2 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {isLoggedIn ? 'QUICK ACCESS' : 'QUICK ACCESS (SIGN IN REQUIRED)'}
                  </Typography>
                </Divider>

                <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {quickActions.map((item) => (
                    <ListItemButton
                      key={item.label}
                      onClick={() => goProtected(item.path)}
                      sx={{
                        borderRadius: 2,
                        border: '1px solid #EEF2F7',
                        px: 1.5,
                        py: 1.15,
                        justifyContent: 'space-between',
                        '&:hover': { bgcolor: '#F4F7FB', borderColor: '#CBD8EA' },
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box sx={{ p: 0.85, borderRadius: 1.5, bgcolor: '#EAF1FA', display: 'flex' }}>
                          {item.icon}
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" sx={{ color: 'primary.main', fontWeight: 700, lineHeight: 1.25 }}>
                            {item.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">{item.sub}</Typography>
                        </Box>
                      </Stack>
                      <ArrowForward fontSize="small" sx={{ color: '#64748B' }} />
                    </ListItemButton>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Box>
        </Container>
      </Box>

      {/* Banking Products Section */}
      <Container id="products" maxWidth="lg" sx={{ py: { xs: 7, md: 9 }, scrollMarginTop: '80px' }}>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: 1.4 }}>
            BANKING SOLUTIONS
          </Typography>
          <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 800, mt: 0.5, mb: 1, fontSize: { xs: '1.7rem', md: '2.1rem' } }}>
            Products Built Around Your Goals
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 560, mx: 'auto' }}>
            Simple, transparent retail banking services designed for everyday convenience.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          {products.map((p) => (
            <Card
              key={p.title}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 28px rgba(15, 36, 66, 0.08)' },
              }}
            >
              <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ mb: 2, p: 1.2, borderRadius: 2, bgcolor: '#EAF1FA', width: 'fit-content', display: 'flex' }}>
                  {p.icon}
                </Box>
                <Typography variant="caption" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: 0.8 }}>
                  {p.tag}
                </Typography>
                <Typography variant="h6" sx={{ color: 'primary.main', mt: 0.5, mb: 1, fontSize: '1.08rem' }}>
                  {p.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65, mb: 2.5, flexGrow: 1 }}>
                  {p.desc}
                </Typography>
                <Button
                  size="small"
                  endIcon={<ArrowForward fontSize="small" />}
                  onClick={() => (p.requiresAuth ? goProtected(p.path) : navigate(p.path))}
                  sx={{ alignSelf: 'flex-start', px: 0, fontWeight: 700 }}
                >
                  {p.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>

      {/* Interactive Loan EMI Estimator */}
      <Box id="calculator" sx={{ bgcolor: '#FFFFFF', borderTop: '1px solid #E3E8EF', borderBottom: '1px solid #E3E8EF', py: { xs: 7, md: 9 }, scrollMarginTop: '80px' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: 1.4 }}>
              PLAN YOUR BORROWING
            </Typography>
            <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 800, mt: 0.5, mb: 1, fontSize: { xs: '1.7rem', md: '2.1rem' } }}>
              Personal Loan EMI Estimator
            </Typography>
            <Typography color="text.secondary">
              Slide to preview your estimated monthly repayment before you apply.
            </Typography>
          </Box>

          <Card sx={{ borderRadius: 3, border: '1px solid #D8E2EF', overflow: 'hidden' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.25fr 0.75fr' } }}>
              {/* Sliders */}
              <Box sx={{ p: { xs: 3, md: 4.5 } }}>
                <Stack spacing={3.5}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Loan Amount</Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'secondary.main', fontVariantNumeric: 'tabular-nums' }}>
                        {inr.format(loanAmount)}
                      </Typography>
                    </Stack>
                    <Slider
                      value={loanAmount}
                      min={10000}
                      max={1000000}
                      step={10000}
                      onChange={(_, val) => setLoanAmount(val)}
                      aria-label="Loan Amount"
                    />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">₹10,000</Typography>
                      <Typography variant="caption" color="text.secondary">₹10,00,000</Typography>
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Repayment Tenure</Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'secondary.main', fontVariantNumeric: 'tabular-nums' }}>
                        {tenureMonths} Months
                      </Typography>
                    </Stack>
                    <Slider
                      value={tenureMonths}
                      min={6}
                      max={60}
                      step={6}
                      onChange={(_, val) => setTenureMonths(val)}
                      aria-label="Repayment Tenure"
                    />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">6 Months</Typography>
                      <Typography variant="caption" color="text.secondary">60 Months</Typography>
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Indicative Interest Rate (p.a.)</Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'secondary.main', fontVariantNumeric: 'tabular-nums' }}>
                        {annualRate.toFixed(1)}%
                      </Typography>
                    </Stack>
                    <Slider
                      value={annualRate}
                      min={8.5}
                      max={16}
                      step={0.5}
                      onChange={(_, val) => setAnnualRate(val)}
                      aria-label="Interest Rate"
                    />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">8.5%</Typography>
                      <Typography variant="caption" color="text.secondary">16.0%</Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Box>

              {/* Result Panel */}
              <Box sx={{ bgcolor: '#1F3A5F', color: 'white', p: { xs: 3, md: 4.5 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="overline" sx={{ color: '#E8C574', fontWeight: 700, letterSpacing: 1.2 }}>
                    ESTIMATED MONTHLY EMI
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, mt: 0.5, mb: 3, fontVariantNumeric: 'tabular-nums' }}>
                    {inr.format(emiSummary.emi)}
                  </Typography>

                  <Stack spacing={1.5} sx={{ pb: 3, borderBottom: '1px solid rgba(255,255,255,0.16)' }}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>Principal Amount</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{inr.format(loanAmount)}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>Estimated Interest</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{inr.format(emiSummary.totalInterest)}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>Total Payable</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#E8C574', fontVariantNumeric: 'tabular-nums' }}>{inr.format(emiSummary.totalPayable)}</Typography>
                    </Stack>
                  </Stack>
                </Box>

                <Box sx={{ mt: 3 }}>
                  <Button
                    fullWidth
                    size="large"
                    variant="contained"
                    endIcon={<ArrowForward />}
                    onClick={() => goProtected('/loans')}
                    sx={{ bgcolor: '#D4A843', color: '#0E1F38', fontWeight: 700, '&:hover': { bgcolor: '#E2BA5B' } }}
                  >
                    Apply for This Loan
                  </Button>
                  <Typography variant="caption" sx={{ display: 'block', mt: 1.25, color: 'rgba(255,255,255,0.65)', textAlign: 'center' }}>
                    Indicative estimate for planning only.
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Card>
        </Container>
      </Box>

      {/* 3-Step Onboarding Band */}
      <Container id="how-it-works" maxWidth="lg" sx={{ py: { xs: 7, md: 8 }, scrollMarginTop: '80px' }}>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: 1.4 }}>
            GET STARTED
          </Typography>
          <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 800, mt: 0.5, fontSize: { xs: '1.7rem', md: '2.1rem' } }}>
            Start Banking in 3 Simple Steps
          </Typography>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 4 }}>
          {steps.map((s) => (
            <Card key={s.num} sx={{ textAlign: 'center', p: 3 }}>
              <Typography variant="h3" sx={{ color: '#DCE6F5', fontWeight: 900, lineHeight: 1, mb: 1.5 }}>
                {s.num}
              </Typography>
              <Typography variant="h6" sx={{ color: 'primary.main', mb: 1 }}>{s.title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>{s.desc}</Typography>
            </Card>
          ))}
        </Box>
      </Container>

      {/* Customer Security Promise */}
      <Container id="security" maxWidth="lg" sx={{ pb: { xs: 7, md: 9 }, flexGrow: 1, scrollMarginTop: '80px' }}>
        <Card sx={{ bgcolor: '#FFFFFF', border: '1px solid #D8E2EF', borderRadius: 3 }}>
          <CardContent sx={{ p: { xs: 3, md: 4.5 } }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3.5 }}>
              <Stack direction="row" spacing={2}>
                <GppGood sx={{ fontSize: 34, color: 'primary.main', flexShrink: 0 }} />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                    Protected NetBanking
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Industry-standard encryption and automatic session expiry protect your account across every device.
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={2}>
                <NotificationsActive sx={{ fontSize: 34, color: 'primary.main', flexShrink: 0 }} />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                    Instant Account Alerts
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Receive timely notifications for incoming transfers, deposits, and loan decisions.
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={2}>
                <VerifiedUser sx={{ fontSize: 34, color: 'primary.main', flexShrink: 0 }} />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                    Verified Every Step
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Review recipient details before every transfer and keep a clear reference receipt for every payment.
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Container>

      {/* Footer with Security Advisory */}
      <Box component="footer" sx={{ bgcolor: '#0B192E', color: 'rgba(255,255,255,0.78)', py: 4 }}>
        <Container maxWidth="lg">
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              textAlign: 'center',
              bgcolor: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.82)',
              py: 1,
              px: 2,
              borderRadius: 1.5,
              mb: 3,
            }}
          >
            Security Reminder: Never share your password or OTP with anyone. SecureBank360 never asks for your credentials over phone or email.
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 800 }}>
                SecureBank360
              </Typography>
              <Typography variant="caption" sx={{ color: '#E8C574', letterSpacing: 0.8 }}>
                TRUSTED. SECURE. ALWAYS.
              </Typography>
            </Box>
            <Stack direction="row" spacing={2.5}>
              <Button size="small" sx={{ color: 'rgba(255,255,255,0.82)' }} onClick={() => navigate('/login')}>Login</Button>
              <Button size="small" sx={{ color: 'rgba(255,255,255,0.82)' }} onClick={() => navigate('/register')}>Open Account</Button>
              <Button size="small" sx={{ color: 'rgba(255,255,255,0.82)' }} onClick={() => goProtected('/dashboard')}>Dashboard</Button>
            </Stack>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
              &copy; {new Date().getFullYear()} SecureBank360. All rights reserved.
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  )
}