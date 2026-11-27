import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Transfer from './pages/Transfer'
import Statement from './pages/Statement'
import Loans from './pages/Loans'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import AdminLoans from './pages/admin/AdminLoans'
import AdminDeposit from './pages/admin/AdminDeposit'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transfer" element={<Transfer />} />
          <Route path="/statement" element={<Statement />} />
          <Route path="/loans" element={<Loans />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin/loans" element={<AdminLoans />} />
            <Route path="/admin/deposit" element={<AdminDeposit />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}