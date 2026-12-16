import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Crown, ExternalLink, LogOut } from 'lucide-react'
import { SITE } from '../lib/site'
import { SiteProblem } from '../components/ui'
import { api, parseDate, type Account as AccountT } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useBilling } from '../lib/billing'
import { ErrorNote } from '../components/ui'
import { MarkTile } from '../components/Logo'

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
    <div className="mx-auto max-w-sm space-y-7 pt-2">
      <div>
        <MarkTile size={56} />
        <h1 className="serif mt-6 text-[2.3rem] font-semibold leading-tight">{mode === 'signup' ? 'Make your desk.' : 'Welcome back.'}</h1>
        <p className="mt-1 text-mute">{mode === 'signup' ? 'Free to start, with 8 credits and three sample beliefs.' : 'Sign in to your desk.'}</p>
      </div>
      <div className="flex gap-6 border-b border-line">
        {(['signup', 'signin'] as const).map((m) => (
          <button key={m} type="button" onClick={() => switchTo(m)} className={`-mb-px border-b-2 pb-2 text-sm font-bold ${mode === m ? 'border-tang text-plum' : 'border-transparent text-mute hover:text-plum'}`}>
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
        <button className="btn btn-ink w-full" disabled={busy}>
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

  const renews =
    account.plan === 'open'
      ? 'Free'
      : `${account.term === 'yearly' ? 'Yearly' : 'Monthly'}${account.planRenewsAt ? `, renews ${parseDate(account.planRenewsAt).toLocaleDateString()}` : ''}`

  return (
    <div className="space-y-8">
      <div>
        <p className="kicker">your account</p>
        <h1 className="serif mt-1 text-[2.4rem] font-semibold leading-tight">{account.name || 'Your account'}</h1>
        {account.email && <p className="text-mute">{account.email}</p>}
        {account.owner && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-tang"><Crown size={15} /> Owner access</p>
        )}
      </div>

      <dl className="border-t border-line">
        <Link to="/plans" className="flex items-baseline justify-between gap-4 border-b border-line py-4 hover:text-tang">
          <dt className="meta">Plan</dt>
          <dd className="text-right"><span className="serif text-xl font-semibold">{account.planName}</span><span className="block text-sm text-mute">{renews}</span></dd>
        </Link>
        <Link to="/plans" className="flex items-baseline justify-between gap-4 border-b border-line py-4 hover:text-tang">
          <dt className="meta">Credits</dt>
          <dd className="text-right">
            <span className="serif text-xl font-semibold">{account.owner ? 'Unlimited' : account.credits}</span>
            <span className="block text-sm text-mute">
              {account.owner ? 'Owner: never charged' : account.nextGrantAt ? `More on ${parseDate(account.nextGrantAt).toLocaleDateString()}` : 'One-time grant'}
            </span>
          </dd>
        </Link>
      </dl>

      {billing.managementURL && account.planSource === 'revenuecat' && (
        <a href={billing.managementURL} target="_blank" rel="noopener" className="btn btn-line w-full">
          Manage subscription <ExternalLink size={16} />
        </a>
      )}

      <form onSubmit={save} className="space-y-3">
        <label className="kicker block" htmlFor="name">your name</label>
        <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} />
        <ErrorNote error={error} />
        <button className="btn btn-line w-full" disabled={!name.trim() || name === account.name}>{saved ? 'Saved' : 'Save name'}</button>
      </form>

      {ledger.length > 0 && (
        <section>
          <p className="kicker">credit history</p>
          <ul className="mt-2 border-t border-line">
            {ledger.slice(0, 12).map((l, i) => (
              <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-3 text-sm">
                <span>{l.reason}<span className="ml-2 text-mute">{parseDate(l.createdAt).toLocaleDateString()}</span></span>
                <span className={`serif text-base ${l.delta > 0 ? 'text-tang' : 'text-mute'}`}>{l.delta > 0 ? '+' : ''}{l.delta}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {SITE ? (
        <p className="text-sm text-mute">You're signed in with your claude.ai account. Your desk is private to you.</p>
      ) : (
        <button onClick={() => { logout(); navigate('/') }} className="btn btn-line w-full">
          <LogOut size={18} /> Sign out
        </button>
      )}
    </div>
  )
}

export default function Account() {
  const { account, ready } = useAuth()
  if (!ready) return null
  if (SITE && !account) return <SiteProblem />
  return account ? <Profile account={account} /> : <AuthForm />
}
