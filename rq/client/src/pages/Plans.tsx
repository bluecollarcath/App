import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Crown } from 'lucide-react'
import { api, money, type Account, type Plan, type PlanId, type Term } from '../lib/api'
import { useAuth } from '../lib/auth'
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
  const [plans, setPlans] = useState<Plan[]>([])
  const [costs, setCosts] = useState({ belief: 1, examination: 2 })
  const [billing, setBilling] = useState('preview')
  const [term, setTerm] = useState<Term>(account?.term ?? 'monthly')
  const [busy, setBusy] = useState<PlanId | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api<{ plans: Plan[]; costs: typeof costs; billing: string }>('/plans').then((r) => {
      setPlans(r.plans)
      setCosts(r.costs)
      setBilling(r.billing)
    })
  }, [])

  async function choose(plan: PlanId) {
    if (!account) return navigate('/account?mode=signup&next=/plans')
    setBusy(plan)
    setError(null)
    try {
      const r = await api<{ account: Account }>('/plan', { method: 'POST', body: JSON.stringify({ plan, term }) })
      setAccount(r.account)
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
          const top = p.id === 'chambers'
          return (
            <div key={p.id} className={`plate relative flex flex-col p-5 ${top ? '!border-mint-deep shadow-[0_0_40px_-12px_rgba(61,220,132,0.45)]' : ''}`}>
              {top && <span className="absolute -top-2.5 right-4 rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-ink">Most to it</span>}
              <h2 className="text-lg font-bold">{p.name}</h2>
              <p className="text-sm text-dim">{TAGLINES[p.id]}</p>
              <p className="mt-4">
                <span className="text-3xl font-bold">{money(price)}</span>
                {price > 0 && <span className="text-dim"> / {term === 'monthly' ? 'month' : 'year'}</span>}
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex gap-2 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-mint" />{perk}</li>
                ))}
              </ul>
              <button
                onClick={() => choose(p.id)}
                disabled={busy !== null || currentTerm}
                className={`btn mt-5 w-full ${top ? 'btn-primary' : 'btn-ghost'}`}
              >
                {currentTerm ? 'Your plan' : current ? `Switch to ${term}` : busy === p.id ? 'Setting…' : p.id === 'open' ? 'Use Open' : `Choose ${p.name}`}
              </button>
            </div>
          )
        })}
      </div>

      <p className="text-center text-xs text-dim">
        Paid plans get their credits each month, yearly plans included. Switching between monthly and yearly does not reset credits.
        {billing === 'preview' && ' Preview: choosing a plan sets it on your account; no card is charged.'}
      </p>
    </div>
  )
}
