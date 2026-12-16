import { BrowserRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AuthProvider, useAuth } from './lib/auth'
import { BillingProvider } from './lib/billing'
import { Layout } from './components/Layout'
import { SiteProblem } from './components/ui'
import { SITE } from './lib/site'
import Home from './pages/Home'
import Desk from './pages/Desk'
import NewBelief from './pages/NewBelief'
import Belief from './pages/Belief'
import Repository from './pages/Repository'
import Plans from './pages/Plans'
import Account from './pages/Account'

function RequireAccount({ children }: { children: ReactNode }) {
  const { account, ready } = useAuth()
  const location = useLocation()
  if (!ready) return null
  if (SITE && !account) return <SiteProblem />
  if (!account) return <Navigate to={`/account?mode=signup&next=${encodeURIComponent(location.pathname)}`} replace />
  return children
}

// The website runs inside claude.ai, which keeps its own address bar, so it routes in memory.
const Router = SITE ? MemoryRouter : BrowserRouter

export default function App() {
  return (
    <AuthProvider>
      <BillingProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/plans" element={<Plans />} />
            <Route path="/account" element={<Account />} />
            <Route path="/desk" element={<RequireAccount><Desk /></RequireAccount>} />
            <Route path="/new" element={<RequireAccount><NewBelief /></RequireAccount>} />
            <Route path="/b/:id" element={<RequireAccount><Belief /></RequireAccount>} />
            <Route path="/repository" element={<RequireAccount><Repository /></RequireAccount>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
      </BillingProvider>
    </AuthProvider>
  )
}
