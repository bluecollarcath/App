import { useState, type FormEvent } from 'react'
import { Screen } from '../components/Screen'
import { Notice } from '../components/ui'
import { useAuth } from '../lib/auth'
import { ApiError } from '../lib/api'

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      setSent(await requestPasswordReset(email))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen title="Reset your password" subtitle="We’ll email you a link to choose a new one." back="/premium">
      {sent ? (
        <Notice tone="tip" title="Check your email">
          {sent} The link works for 1 hour. Don’t see it? Check your spam folder.
        </Notice>
      ) : (
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-white p-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-emerald"
            />
          </label>
          {error && <p className="text-sm text-risk">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-xl bg-emerald py-3 font-semibold text-white disabled:opacity-60">
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
    </Screen>
  )
}
