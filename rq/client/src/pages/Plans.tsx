import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Crown, ExternalLink } from 'lucide-react'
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
      <div>
        <p className="label text-red">Plans</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">Plans and credits</h1>
        <p className="mt-2 max-w-md leading-relaxed text-dim">
          Credits pay for the work. A new belief costs {costs.belief} credit; an examination costs {costs.examination}.
        </p>
      </div>

      {account?.owner && (
        <p className="sheet flex items-center gap-2 p-4 text-sm"><Crown size={16} className="text-red" /> You have owner access: nothing costs credits and every Chambers feature is on.</p>
      )}

      <div className="flex w-fit border border-rule">
        {(['monthly', 'yearly'] as Term[]).map((t) => (
          <button key={t} onClick={() => setTerm(t)} className={`px-4 py-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition-colors ${term === t ? 'bg-bone text-ink' : 'text-dim hover:text-bone'}`}>
            {t === 'monthly' ? 'Monthly' : 'Yearly · 2 mo free'}
          </button>
        ))}
      </div>
      <ErrorNote error={error} />

      <div className="grid border-l border-t border-rule sm:grid-cols-2">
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
            <div key={p.id} className={`relative flex flex-col border-b border-r border-rule p-5 ${top ? 'bg-sheet' : ''}`}>
              {top && <span className="absolute left-0 top-0 h-full w-1 bg-red" aria-hidden />}
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold">{p.name}</h2>
                {top && <span className="tag tag-red">Recommended</span>}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-dim">{TAGLINES[p.id]}</p>
              <p className="mt-4">
                <span className="font-mono text-2xl font-semibold">{checkoutPrice ?? money(price)}</span>
                {price > 0 && <span className="label"> / {term === 'monthly' ? 'month' : 'year'}</span>}
              </p>
              <ul className="mt-4 flex-1 space-y-2 border-t border-rule pt-4">
                {p.perks.map((perk) => (
                  <li key={perk} className="grid grid-cols-[1.1rem_1fr] text-sm leading-relaxed"><span className="font-mono text-red">—</span>{perk}</li>
                ))}
              </ul>
              <button
                onClick={() => choose(p.id)}
                disabled={busy !== null || currentTerm || unavailable || (billing.live && !subscribed && p.id === 'open') || (subscribed && !billing.managementURL)}
                className={`btn mt-5 w-full ${top ? 'btn-red' : 'btn-ghost'}`}
              >
                {label}
                {subscribed && !currentTerm && <ExternalLink size={15} />}
              </button>
            </div>
          )
        })}
      </div>

      <p className="font-mono text-[0.7rem] leading-relaxed text-dim">
        Paid plans get their credits each month, yearly plans included. Switching between monthly and yearly does not reset credits.
        {!billing.live && ' Preview: choosing a plan sets it on your account; no card is charged.'}
        {billing.live && ' Payments are handled securely by RevenueCat. Cancel any time; you keep your plan until the period ends.'}
      </p>
    </div>
  )
}
