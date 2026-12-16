import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken, type Account } from './api'
import { SITE } from './site'

type AuthContextValue = {
  account: Account | null
  ready: boolean
  /** Why the desk could not be opened (website build only). */
  problem: string | null
  signup: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setAccount: (a: Account) => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null)
  const [ready, setReady] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!SITE && !getToken()) return
    try {
      const { account } = await api<{ account: Account }>('/me')
      setAccount(account)
      setProblem(null)
    } catch (e) {
      if (SITE) setProblem(e instanceof Error ? e.message : 'Your desk could not be opened.')
      setToken(null)
      setAccount(null)
    }
  }, [])

  useEffect(() => {
    refresh().finally(() => setReady(true))
  }, [refresh])

  async function signup(name: string, email: string, password: string) {
    const r = await api<{ token: string; account: Account }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
    setToken(r.token)
    setAccount(r.account)
  }

  async function login(email: string, password: string) {
    const r = await api<{ token: string; account: Account }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(r.token)
    setAccount(r.account)
  }

  function logout() {
    setToken(null)
    setAccount(null)
  }

  return (
    <AuthContext.Provider value={{ account, ready, problem, signup, login, logout, setAccount, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
