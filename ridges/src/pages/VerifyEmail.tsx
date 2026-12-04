import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Notice } from '../components/ui'
import { useAuth } from '../lib/auth'
import { ApiError } from '../lib/api'

export default function VerifyEmail() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { verifyEmail } = useAuth()
  const [result, setResult] = useState<{ ok: boolean; message?: string } | null>(token ? null : { ok: false, message: 'This link is incomplete.' })
  const started = useRef(false)

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verifyEmail(token)
      .then(() => setResult({ ok: true }))
      .catch((err) => setResult({ ok: false, message: err instanceof ApiError ? err.message : 'Something went wrong.' }))
  }, [token, verifyEmail])

  return (
    <Screen title="Verify your email">
      {!result ? (
        <div className="flex items-center justify-center gap-2 py-10 text-ink-soft">
          <Loader2 size={18} className="animate-spin" /> Verifying…
        </div>
      ) : result.ok ? (
        <Notice tone="tip" title="Email verified">
          Thanks. If this account is an owner account, owner access is now active.
        </Notice>
      ) : (
        <Notice tone="risk" title="Couldn’t verify">
          {result.message} You can request a new link from the Me tab.
        </Notice>
      )}
      <Link to="/me" className="mt-4 block rounded-xl bg-emerald py-3 text-center font-semibold text-white">
        Go to Me
      </Link>
    </Screen>
  )
}
