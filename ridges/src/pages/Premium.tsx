import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Notice } from '../components/ui'
import { useAuth } from '../lib/auth'
import { useSubscription } from '../lib/subscription'
import { ApiError } from '../lib/api'
import { allLessons } from '../data/catalog'
import { tools } from '../data/tools'
import { isLessonFree } from '../lib/access'
import { isNative, storeName } from '../lib/platform'

const premiumLessons = allLessons.filter((l) => !isLessonFree(l.id)).length
const premiumTools = tools.filter((t) => !t.free).length

const benefits = [
  `${premiumLessons} more lessons: the float, rewards, the paycheck-to-HYSA system, 0% card arbitrage, credit-score engineering, OPM, real estate, tax strategy, and a full Generational Wealth module`,
  `${premiumTools} advanced calculators: Float, Rewards Optimizer, 0% APR Planner, Head Start, Leverage Spread`,
]

export default function Premium() {
  const { user, ready } = useAuth()
  const { premium } = useSubscription()
  return (
    <Screen title="Ridges Premium" subtitle="The full playbook for using money like the wealthy." back="/me">
      {premium ? (
        <Active />
      ) : (
        <>
          <ul className="mb-5 space-y-2">
            {benefits.map((b) => (
              <li key={b} className="flex gap-2 text-sm leading-relaxed">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald" /> {b}
              </li>
            ))}
          </ul>
          <Notice tone="tip" title="Always free">
            The readiness check, the Mindset, Usury and Guardrails modules, the first lesson of every module, the
            wills-and-beneficiaries lesson, the glossary, and the Debt Payoff, True APR and Utilization tools stay free.
            Nobody should have to pay to get out of debt.
          </Notice>
          <div className="mt-5">{!ready ? <p className="text-sm text-ink-soft">Loading…</p> : user ? <Plans /> : <AuthForms />}</div>
        </>
      )}
    </Screen>
  )
}

function Active() {
  const { managementUrl, manage } = useSubscription()
  const { user } = useAuth()
  if (user?.role === 'owner')
    return (
      <Card className="border-gold/50 bg-gold-pale">
        <div className="font-semibold">Owner access</div>
        <div className="text-sm text-ink-soft">Every lesson and calculator is unlocked for your account. No subscription needed.</div>
      </Card>
    )
  return (
    <Card className="border-emerald/40 bg-emerald-light/50">
      <div className="flex items-center gap-3">
        <ShieldCheck size={26} className="text-emerald" />
        <div>
          <div className="font-semibold">Premium is active</div>
          <div className="text-sm text-ink-soft">Every lesson and calculator is unlocked.</div>
        </div>
      </div>
      {(managementUrl || isNative) && (
        <button onClick={() => manage()} className="mt-3 inline-block text-sm font-semibold text-emerald">
          Manage or cancel subscription
        </button>
      )}
    </Card>
  )
}

function Plans() {
  const { plans, purchase, restore, configured, loading, startError, sandbox } = useSubscription()
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  async function run(action: () => Promise<void>, failure: string) {
    setError(null)
    setNote(null)
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : failure)
    } finally {
      setBusy(false)
    }
  }
  const buy = (planId: string) =>
    run(async () => {
      const result = await purchase(planId)
      if (result === 'not-entitled')
        setError(
          'Your payment went through, but Premium wasn’t switched on for it. Please contact support and we’ll fix it right away.',
        )
    }, 'The purchase could not be completed.')
  const restorePurchases = () =>
    run(async () => {
      if (!(await restore())) setNote(`No active subscription was found for this ${storeName ? `${storeName} account` : 'account'}.`)
    }, 'Purchases could not be restored. Please try again.')

  if (!configured)
    return (
      <Notice tone="example" title="Subscriptions aren’t configured yet">
        {isNative
          ? 'Set the RevenueCat app key for this platform (VITE_REVENUECAT_IOS_KEY or VITE_REVENUECAT_ANDROID_KEY) and rebuild.'
          : 'Set VITE_REVENUECAT_API_KEY to your RevenueCat Web Billing public key to enable purchases.'}
      </Notice>
    )
  if (loading) return <p className="text-sm text-ink-soft">Loading plans…</p>

  return (
    <div className="space-y-2">
      {plans.length ? (
        <>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Choose a plan</h2>
          {plans.map((plan) => (
            <button
              key={plan.id}
              onClick={() => buy(plan.id)}
              disabled={busy}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 text-left active:scale-[0.99] disabled:opacity-60"
            >
              <div>
                <div className="font-semibold">{plan.title}</div>
                {plan.description && <div className="text-xs text-ink-soft">{plan.description}</div>}
              </div>
              <span className="shrink-0 text-right">
                <span className="block font-semibold text-emerald">{plan.price}</span>
                {plan.period && <span className="block text-xs text-ink-soft">{plan.period}</span>}
              </span>
            </button>
          ))}
        </>
      ) : (
        <p className="text-sm text-ink-soft">No plans are available right now — please check back soon.</p>
      )}
      {startError && <p className="text-sm text-risk">Billing error: {startError}</p>}
      {error && <p className="text-sm text-risk">{error}</p>}
      {note && <p className="text-sm text-ink-soft">{note}</p>}
      <p className="pt-1 text-center text-xs leading-relaxed text-ink-soft">
        {storeName
          ? `Payment is charged to your ${storeName} account. The subscription renews automatically unless cancelled at least 24 hours before the end of the current period; manage or cancel it in your ${storeName} settings.`
          : 'Renews automatically. Cancel any time.'}
      </p>
      <div className="flex items-center justify-center gap-4 pt-1 text-xs font-medium text-emerald">
        {isNative && (
          <button onClick={restorePurchases} disabled={busy} className="disabled:opacity-60">
            Restore purchases
          </button>
        )}
        <Link to="/terms">Terms</Link>
        <Link to="/privacy">Privacy</Link>
      </div>
      {sandbox && (
        <p className="pt-1 text-center text-[11px] text-ink-soft">
          Test mode: use card 4242 4242 4242 4242. Customer ID: {user?.id}
        </p>
      )}
    </div>
  )
}

export function AuthForms() {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState<'signup' | 'login'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await signup(email, password)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const input = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-emerald'
  return (
    <div>
      <p className="mb-3 text-sm text-ink-soft">Create an account so your subscription and progress follow you to every device.</p>
      <div className="mb-3 flex rounded-xl bg-paper-dim p-1 text-sm font-medium">
        {(['signup', 'login'] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)} className={`flex-1 rounded-lg py-2 ${mode === m ? 'bg-white shadow-sm' : 'text-ink-soft'}`}>
            {m === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <label className="block text-sm font-medium">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
        </label>
        {error && <p className="text-sm text-risk">{error}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-emerald py-3 font-semibold text-white disabled:opacity-60">
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
        {mode === 'login' && (
          <Link to="/forgot-password" className="block text-center text-sm font-medium text-emerald">
            Forgot your password?
          </Link>
        )}
      </form>
    </div>
  )
}
