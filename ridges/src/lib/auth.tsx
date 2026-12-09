import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken } from './api'

export type User = {
  id: string
  email: string
  emailVerified?: boolean
  role?: 'owner' | 'member'
  /** Listed as an owner on the server, waiting for email verification. */
  ownerPending?: boolean
}

type AuthContextValue = {
  user: User | null
  ready: boolean
  signup: (email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  requestPasswordReset: (email: string) => Promise<string>
  resetPassword: (token: string, password: string) => Promise<void>
  deleteAccount: (password: string) => Promise<void>
  requestEmailVerification: () => Promise<void>
  verifyEmail: (token: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(() => !getToken())

  useEffect(() => {
    if (!getToken()) return
    api<{ user: User }>('/me')
      .then(({ user }) => setUser(user))
      .catch(() => setToken(null))
      .finally(() => setReady(true))
  }, [])

  const signIn = useCallback((token: string, user: User) => {
    setToken(token)
    setUser(user)
  }, [])

  const signup = useCallback(
    async (email: string, password: string) => {
      // The server answers the same way whether or not the email is taken. Sign in with the
      // password just chosen, which works for a new account and for an existing one with that password.
      await api('/auth/signup', { method: 'POST', body: JSON.stringify({ email, password }) })
      try {
        const r = await api<{ token: string; user: User }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        signIn(r.token, r.user)
      } catch {
        throw new Error('That password didn’t sign you in. If you already have an account, use its password or reset it.')
      }
    },
    [signIn],
  )

  const login = useCallback(
    async (email: string, password: string) => {
      const r = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      signIn(r.token, r.user)
    },
    [signIn],
  )

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    const r = await api<{ message: string }>('/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) })
    return r.message
  }, [])

  const resetPassword = useCallback(
    async (token: string, password: string) => {
      const r = await api<{ token: string; user: User }>('/auth/reset', { method: 'POST', body: JSON.stringify({ token, password }) })
      signIn(r.token, r.user)
    },
    [signIn],
  )

  const deleteAccount = useCallback(
    async (password: string) => {
      await api('/account', { method: 'DELETE', body: JSON.stringify({ password }) })
      logout()
    },
    [logout],
  )

  const requestEmailVerification = useCallback(async () => {
    await api('/auth/verify-email/request', { method: 'POST' })
  }, [])

  const verifyEmail = useCallback(async (token: string) => {
    const r = await api<{ user: User }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
    // Update the signed-in user if it's the same account (the link may be opened on another device).
    setUser((u) => (u && u.id === r.user.id ? r.user : u))
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, ready, signup, login, logout, requestPasswordReset, resetPassword, deleteAccount, requestEmailVerification, verifyEmail }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
