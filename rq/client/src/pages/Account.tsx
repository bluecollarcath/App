import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Crown, ExternalLink, LogOut } from 'lucide-react'
import { api, parseDate, type Account as AccountT } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useBilling } from '../lib/billing'
import { ErrorNote } from '../components/ui'
import { Mark } from '../components/Logo'

function AuthForm() {
  const { signup, login } = useAuth()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const mode = params.get('mode') === 'signin' ? 'signin' : 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') await signup(name, email, password)
      else await login(email, password)
      navigate(params.get('next') || '/desk', { replace: true })
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  function switchTo(m: string) {
    const next = new URLSearchParams(params)
    next.set('mode', m)
    setParams(next, { replace: true })
    setError(null)
  }

  return (
    <div className="mx-auto max-w-sm space-y-6 pt-4">
      <div className="text-center">
        <div className="mx-auto w-fit"><Mark size={56} /></div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">{mode === 'signup' ? 'Make your desk' : 'Welcome back'}</h1>
        <p className="mt-1 text-sm text-dim">{mode === 'signup' ? 'Free to start, with 8 credits and three samples.' : 'Sign in to your desk.'}</p>
      </div>
      <div className="grid grid-cols-2 rounded-xl border border-edge bg-plate p-1">
        {(['signup', 'signin'] as const).map((m) => (
          <button key={m} type="button" onClick={() => switchTo(m)} className={`rounded-lg py-2 text-sm font-semibold ${mode === m ? 'bg-plate-2 text-bone' : 'text-dim'}`}>
            {m === 'signup' ? 'Sign up' : 'Sign in'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'signup' && (
          <input className="field" placeholder="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input className="field" type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          className="field"
          type="password"
          placeholder={mode === 'signup' ? 'Password (8+ characters)' : 'Password'}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={mode === 'signup' ? 8 : undefined}
          required
        />
        <ErrorNote error={error} />
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

function Profile({ account }: { account: AccountT }) {
  const { setAccount, logout } = useAuth()
  const billing = useBilling()
  const navigate = useNavigate()
  const [name, setName] = useState(account.name)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ledger, setLedger] = useState<{ delta: number; reason: string; createdAt: string }[]>([])

  useEffect(() => {
    api<{ entries: typeof ledger }>('/ledger').then((r) => setLedger(r.entries)).catch(() => {})
  }, [account.credits])

  async function save(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const r = await api<{ account: AccountT }>('/me', { method: 'PATCH', body: JSON.stringify({ name }) })
      setAccount(r.account)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="plate flex items-center gap-4 p-5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-mint/15 text-xl font-bold text-mint">
          {account.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{account.name}</p>
          <p className="truncate text-sm text-dim">{account.email}</p>
          {account.owner && <span className="chip mt-1.5 !text-amber"><Crown size={11} /> Owner access</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Link to="/plans" className="plate p-4 hover:border-mint-deep/60">
          <p className="text-xs uppercase tracking-wider text-dim">Plan</p>
          <p className="mt-1 text-lg font-semibold">{account.planName}</p>
          <p className="text-xs text-dim">
            {account.plan === 'open'
              ? 'Free'
              : account.planRenewsAt
                ? `${account.term === 'yearly' ? 'Yearly' : 'Monthly'} · renews ${parseDate(account.planRenewsAt).toLocaleDateString()}`
                : account.term === 'yearly' ? 'Yearly' : 'Monthly'}
          </p>
        </Link>
        <Link to="/plans" className="plate p-4 hover:border-mint-deep/60">
          <p className="text-xs uppercase tracking-wider text-dim">Credits</p>
          <p className="mt-1 font-mono text-lg font-semibold text-mint">{account.owner ? '∞' : account.credits}</p>
          <p className="text-xs text-dim">
            {account.owner ? 'Owner: never charged' : account.nextGrantAt ? `More on ${parseDate(account.nextGrantAt).toLocaleDateString()}` : 'One-time grant'}
          </p>
        </Link>
      </div>

      {billing.managementURL && account.planSource === 'revenuecat' && (
        <a href={billing.managementURL} target="_blank" rel="noopener" className="btn btn-ghost w-full">
          Manage subscription <ExternalLink size={16} />
        </a>
      )}

      <form onSubmit={save} className="plate space-y-3 p-5">
        <label className="block text-sm font-semibold" htmlFor="name">Name</label>
        <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} />
        <ErrorNote error={error} />
        <button className="btn btn-ghost w-full" disabled={!name.trim() || name === account.name}>{saved ? 'Saved' : 'Save name'}</button>
      </form>

      {ledger.length > 0 && (
        <div className="plate p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-dim">Credit history</h2>
          <ul className="mt-3 divide-y divide-edge">
            {ledger.slice(0, 12).map((l, i) => (
              <li key={i} className="flex items-center justify-between py-2 text-sm">
                <span>{l.reason}<span className="ml-2 text-xs text-dim">{parseDate(l.createdAt).toLocaleDateString()}</span></span>
                <span className={`font-mono ${l.delta >= 0 ? 'text-mint' : 'text-dim'}`}>{l.delta > 0 ? '+' : ''}{l.delta}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button onClick={() => { logout(); navigate('/') }} className="btn btn-ghost w-full">
        <LogOut size={18} /> Sign out
      </button>
    </div>
  )
}

export default function Account() {
  const { account, ready } = useAuth()
  if (!ready) return null
  return account ? <Profile account={account} /> : <AuthForm />
}
