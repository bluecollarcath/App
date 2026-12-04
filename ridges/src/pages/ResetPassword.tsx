import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { Notice } from '../components/ui'
import { useAuth } from '../lib/auth'
import { ApiError } from '../lib/api'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { resetPassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      setError('The passwords don’t match.')
      return
    }
    setError(null)
    setBusy(true)
    try {
      await resetPassword(token, password)
      setDone(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const input = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-emerald'
  return (
    <Screen title="Choose a new password">
      {!token ? (
        <Notice tone="risk" title="This link is incomplete">
          Open the link from your email again, or <Link to="/forgot-password" className="underline">request a new one</Link>.
        </Notice>
      ) : done ? (
        <div className="space-y-4">
          <Notice tone="tip" title="Password updated">
            You’re signed in. For your security, any other devices signed in to this account have been signed out.
          </Notice>
          <Link to="/" className="block rounded-xl bg-emerald py-3 text-center font-semibold text-white">
            Continue
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-white p-4">
          <label className="block text-sm font-medium">
            New password
            <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
          </label>
          <label className="block text-sm font-medium">
            Confirm new password
            <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} />
          </label>
          {error && (
            <p className="text-sm text-risk">
              {error}{' '}
              {error.includes('expired') && (
                <Link to="/forgot-password" className="underline">
                  Request a new link
                </Link>
              )}
            </p>
          )}
          <button type="submit" disabled={busy} className="w-full rounded-xl bg-emerald py-3 font-semibold text-white disabled:opacity-60">
            {busy ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      )}
    </Screen>
  )
}
