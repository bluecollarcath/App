import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { ProgressProvider } from './lib/progress'
import { AuthProvider } from './lib/auth'
import { SubscriptionProvider } from './lib/subscription'
import { TabBar } from './components/TabBar'
import Home from './pages/Home'
import Learn from './pages/Learn'
import ModulePage from './pages/ModulePage'
import LessonPage from './pages/LessonPage'
import Tools from './pages/Tools'
import ToolPage from './pages/ToolPage'
import Readiness from './pages/Readiness'
import Glossary from './pages/Glossary'
import Me from './pages/Me'
import Premium from './pages/Premium'
import About from './pages/About'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import DeleteAccount from './pages/DeleteAccount'
import VerifyEmail from './pages/VerifyEmail'
import Owner from './pages/Owner'
import { Privacy, Terms } from './pages/Legal'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AuthProvider>
    <SubscriptionProvider>
    <ProgressProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-svh flex-1 flex-col">
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/learn/:moduleId" element={<ModulePage />} />
              <Route path="/lesson/:lessonId" element={<LessonPage />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/tools/:toolId" element={<ToolPage />} />
              <Route path="/readiness" element={<Readiness />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="/me" element={<Me />} />
              <Route path="/premium" element={<Premium />} />
              <Route path="/about" element={<About />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/account/delete" element={<DeleteAccount />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/owner" element={<Owner />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </div>
          <TabBar />
        </div>
      </BrowserRouter>
    </ProgressProvider>
    </SubscriptionProvider>
    </AuthProvider>
  )
}
