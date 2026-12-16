import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Crown, ExternalLink } from 'lucide-react'
import { api, money, type Account, type Plan, type PlanId, type Term } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useBilling } from '../lib/billing'
import { ErrorNote, PageHead } from '../components/ui'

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
  const [costs, setCosts] = useState<{ belief: number; examination: number; argument?: number }>({ belief: 1, examination: 2, argument: 1 })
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
    <div className="space-y-8">
      <PageHead kicker="plans & credits" title="Pay for the thinking, not the app.">
        Credits pay for the work. A new belief costs {costs.belief} credit, an examination {costs.examination}, and each time RQ argues back {costs.argument ?? 1}.
      </PageHead>

      {account?.owner && (
        <p className="flex items-center gap-2 border-l-[3px] border-tang bg-cream px-4 py-3 text-sm font-semibold">
          <Crown size={16} className="text-tang" /> You have owner access: nothing costs credits and every Chambers feature is on.
        </p>
      )}

      <div className="flex w-fit border-[1.5px] border-plum" role="group" aria-label="Billing term">
        {(['monthly', 'yearly'] as Term[]).map((t) => (
          <button key={t} onClick={() => setTerm(t)} className={`px-4 py-2 text-sm font-bold transition-colors ${term === t ? 'bg-plum text-cream' : 'text-plum hover:bg-sand-2'}`}>
            {t === 'monthly' ? 'Monthly' : 'Yearly · 2 months free'}
          </button>
        ))}
      </div>
      <ErrorNote error={error} />

      <div className="border-t border-line">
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
            <section key={p.id} className={top ? 'bleed bg-plum py-8 text-cream' : 'border-b border-line py-8'}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="serif text-[1.9rem] font-semibold">{p.name}</h2>
                <p>
                  <span className="serif text-2xl">{checkoutPrice ?? money(price)}</span>
                  {price > 0 && <span className={top ? 'text-cream/70' : 'text-mute'}> / {term === 'monthly' ? 'month' : 'year'}</span>}
                </p>
              </div>
              <p className={`serif mt-1 italic ${top ? 'text-tang' : 'text-mute'}`}>{TAGLINES[p.id]}</p>
              <ul className="mt-4 space-y-1.5">
                {p.perks.map((perk) => (
                  <li key={perk} className="grid grid-cols-[1.2rem_1fr] leading-relaxed"><span className="text-tang">—</span>{perk}</li>
                ))}
              </ul>
              <button
                onClick={() => choose(p.id)}
                disabled={busy !== null || currentTerm || unavailable || (billing.live && !subscribed && p.id === 'open') || (subscribed && !billing.managementURL)}
                className={`btn mt-6 w-full sm:w-auto ${top ? 'btn-tang' : 'btn-line'}`}
              >
                {label}
                {subscribed && !currentTerm && <ExternalLink size={15} />}
              </button>
            </section>
          )
        })}
      </div>

      <p className="text-sm leading-relaxed text-mute">
        Paid plans get their credits each month, yearly plans included. Switching between monthly and yearly does not reset credits.
        {!billing.live && ' Preview: choosing a plan sets it on your account; no card is charged.'}
        {billing.live && ' Payments are handled securely by RevenueCat. Cancel any time; you keep your plan until the period ends.'}
      </p>
    </div>
  )
}
