import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Crown, ExternalLink } from 'lucide-react'
import { api, money, type Account, type Plan, type PlanId, type Term } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useBilling } from '../lib/billing'
import { ErrorNote } from '../components/ui'

const TAGLINES: Record<PlanId, string> = {
  open: 'Try RQ properly.',
  practice: 'A working month of beliefs.',
  review: 'For people who go back and re-examine.',
  chambers: 'Not just more. A place to keep what you have worked out.',
}

export default function Plans() {
  const { account, setAccount } = useAuth()
  const navigate = useNavigate()
  const billing = useBilling()
  const [plans, setPlans] = useState<Plan[]>([])
  const [costs, setCosts] = useState({ belief: 1, examination: 2 })
  const [term, setTerm] = useState<Term>(account?.term ?? 'monthly')
  const [busy, setBusy] = useState<PlanId | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api<{ plans: Plan[]; costs: typeof costs }>('/plans').then((r) => {
      setPlans(r.plans)
      setCosts(r.costs)
    })
  }, [])

  // In live billing, someone already paying through RevenueCat changes or cancels
  // from RevenueCat's subscription page, so they are never billed twice.
  const subscribed = billing.live && account?.planSource === 'revenuecat' && account.plan !== 'open'

  async function choose(plan: PlanId) {
    if (!account) return navigate('/account?mode=signup&next=/plans')
    if (subscribed && billing.managementURL) {
      window.open(billing.managementURL, '_blank', 'noopener')
      return
    }
    setBusy(plan)
    setError(null)
    try {
      if (billing.live) {
        await billing.purchase(plan, term)
      } else {
        const r = await api<{ account: Account }>('/plan', { method: 'POST', body: JSON.stringify({ plan, term }) })
        setAccount(r.account)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Plans</h1>
        <p className="mx-auto mt-2 max-w-md text-dim">
          Credits pay for the work. A new belief costs {costs.belief} credit; an examination costs {costs.examination}.
        </p>
      </div>

      {account?.owner && (
        <p className="plate flex items-center gap-2 p-4 text-sm"><Crown size={16} className="text-amber" /> You have owner access: nothing costs credits and every Chambers feature is on.</p>
      )}

      <div className="mx-auto flex w-fit rounded-xl border border-edge bg-plate p-1">
        {(['monthly', 'yearly'] as Term[]).map((t) => (
          <button key={t} onClick={() => setTerm(t)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${term === t ? 'bg-mint text-ink' : 'text-dim'}`}>
            {t === 'monthly' ? 'Monthly' : 'Yearly · 2 months free'}
          </button>
        ))}
      </div>
      <ErrorNote error={error} />

      <div className="grid gap-3 sm:grid-cols-2">
        {plans.map((p) => {
          const current = account?.plan === p.id
          const currentTerm = current && (p.id === 'open' || account?.term === term)
          const price = term === 'monthly' ? p.monthlyCents : p.yearlyCents
          const checkoutPrice = billing.live ? billing.priceFor(p.id, term) : null
          const unavailable = billing.live && p.id !== 'open' && !subscribed && (!billing.ready || !billing.packageFor(p.id, term))
          const label = currentTerm
            ? 'Your plan'
            : subscribed
              ? p.id === 'open' ? 'Cancel in Manage subscription' : 'Change in Manage subscription'
              : busy === p.id
                ? billing.live ? 'Opening checkout…' : 'Setting…'
                : unavailable
                  ? 'Not available yet'
                  : current
                    ? `Switch to ${term}`
                    : p.id === 'open' ? 'Use Open' : `Choose ${p.name}`
          const top = p.id === 'chambers'
          return (
            <div key={p.id} className={`plate relative flex flex-col p-5 ${top ? '!border-mint-deep shadow-[0_0_40px_-12px_rgba(61,220,132,0.45)]' : ''}`}>
              {top && <span className="absolute -top-2.5 right-4 rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-ink">Most to it</span>}
              <h2 className="text-lg font-bold">{p.name}</h2>
              <p className="text-sm text-dim">{TAGLINES[p.id]}</p>
              <p className="mt-4">
                <span className="text-3xl font-bold">{checkoutPrice ?? money(price)}</span>
                {price > 0 && <span className="text-dim"> / {term === 'monthly' ? 'month' : 'year'}</span>}
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex gap-2 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-mint" />{perk}</li>
                ))}
              </ul>
              <button
                onClick={() => choose(p.id)}
                disabled={busy !== null || currentTerm || unavailable || (billing.live && !subscribed && p.id === 'open') || (subscribed && !billing.managementURL)}
                className={`btn mt-5 w-full ${top ? 'btn-primary' : 'btn-ghost'}`}
              >
                {label}
                {subscribed && !currentTerm && <ExternalLink size={15} />}
              </button>
            </div>
          )
        })}
      </div>

      <p className="text-center text-xs text-dim">
        Paid plans get their credits each month, yearly plans included. Switching between monthly and yearly does not reset credits.
        {!billing.live && ' Preview: choosing a plan sets it on your account; no card is charged.'}
        {billing.live && ' Payments are handled securely by RevenueCat. Cancel any time; you keep your plan until the period ends.'}
      </p>
    </div>
  )
}
