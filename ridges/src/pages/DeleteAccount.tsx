import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { Notice } from '../components/ui'
import { useAuth } from '../lib/auth'
import { useSubscription } from '../lib/subscription'
import { ApiError } from '../lib/api'

export default function DeleteAccount() {
  const { user, ready, deleteAccount } = useAuth()
  const { willRenew, managementUrl } = useSubscription()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmText, setConfirmText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const deleted = useRef(false)

  if (ready && !user && !deleted.current) return <Navigate to="/me" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      deleted.current = true
      await deleteAccount(password)
      navigate('/me', { replace: true, state: { deleted: true } })
    } catch (err) {
      deleted.current = false
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  return (
    <Screen title="Delete account" back="/me">
      <div className="space-y-4">
        <Notice tone="risk" title="This can’t be undone">
          Deleting your account permanently removes your email, password and synced progress from Ridges. Progress
          on this device will be cleared too.
        </Notice>

        {willRenew ? (
          <Notice tone="example" title="Cancel your subscription first">
            Your Premium subscription is still set to renew. Deleting your account doesn’t stop billing, so cancel it
            first, then come back here.{' '}
            {managementUrl && (
              <a href={managementUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
                Manage subscription
              </a>
            )}
          </Notice>
        ) : (
          <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-white p-4">
            <p className="text-sm">
              Signed in as <span className="font-medium">{user?.email}</span>
            </p>
            <label className="block text-sm font-medium">
              Your password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-risk"
              />
            </label>
            <label className="block text-sm font-medium">
              Type DELETE to confirm
              <input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                autoCapitalize="characters"
                className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-risk"
              />
            </label>
            {error && <p className="text-sm text-risk">{error}</p>}
            <button
              type="submit"
              disabled={busy || confirmText.trim().toUpperCase() !== 'DELETE'}
              className="w-full rounded-xl bg-risk py-3 font-semibold text-white disabled:opacity-40"
            >
              {busy ? 'Deleting…' : 'Permanently delete my account'}
            </button>
          </form>
        )}
        <p className="text-center text-sm">
          <Link to="/forgot-password" className="text-emerald">
            Forgot your password?
          </Link>
        </p>
      </div>
    </Screen>
  )
}
