import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { money, pct } from '../../lib/format'

type CardRow = { id: number; name: string; limit: number; balance: number }

export default function Utilization() {
  const [cards, setCards] = useState<CardRow[]>([
    { id: 1, name: 'Card 1', limit: 5000, balance: 1800 },
    { id: 2, name: 'Card 2', limit: 3000, balance: 400 },
  ])
  const [target, setTarget] = useState(9)
  const [azeo, setAzeo] = useState(false)

  const update = (id: number, patch: Partial<CardRow>) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  const add = () => setCards((cs) => [...cs, { id: Date.now(), name: `Card ${cs.length + 1}`, limit: 2000, balance: 0 }])
  const remove = (id: number) => setCards((cs) => cs.filter((c) => c.id !== id))

  const totalLimit = cards.reduce((s, c) => s + c.limit, 0)
  const totalBal = cards.reduce((s, c) => s + c.balance, 0)
  const overall = totalLimit ? (totalBal / totalLimit) * 100 : 0

  // AZEO: keep a small balance (~1–3% of limit, at most what's there) on the card with the largest limit.
  const azeoCard = [...cards].sort((a, b) => b.limit - a.limit)[0]
  const plan = cards.map((c) => {
    let report: number
    if (azeo) report = c.id === azeoCard?.id ? Math.min(c.balance, Math.max(10, Math.round(c.limit * 0.02))) : 0
    else report = Math.min(c.balance, Math.floor((c.limit * target) / 100))
    return { ...c, report, pay: Math.max(0, c.balance - report) }
  })
  const payTotal = plan.reduce((s, p) => s + p.pay, 0)
  const newOverall = totalLimit ? ((totalBal - payTotal) / totalLimit) * 100 : 0

  return (
    <div className="space-y-4">
      {cards.map((c) => (
        <div key={c.id} className="rounded-xl border border-line bg-white p-3">
          <div className="mb-2 flex items-center gap-2">
            <input
              value={c.name}
              onChange={(e) => update(c.id, { name: e.target.value })}
              className="flex-1 bg-transparent font-semibold outline-none"
            />
            <span className={`text-sm font-semibold tabular-nums ${c.limit && c.balance / c.limit > 0.3 ? 'text-risk' : 'text-emerald'}`}>
              {pct(c.limit ? (c.balance / c.limit) * 100 : 0, 0)}
            </span>
            {cards.length > 1 && (
              <button onClick={() => remove(c.id)} aria-label={`Remove ${c.name}`} className="p-1 text-ink-soft">
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Credit limit" prefix="$" value={c.limit} onChange={(n) => update(c.id, { limit: n })} />
            <NumberField label="Current balance" prefix="$" value={c.balance} onChange={(n) => update(c.id, { balance: n })} />
          </div>
        </div>
      ))}
      <button onClick={add} className="flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-line py-2.5 text-sm font-medium text-emerald">
        <Plus size={16} /> Add a card
      </button>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Overall utilization now" value={pct(overall)} tone={overall > 30 ? 'bad' : overall > 10 ? 'gold' : 'good'} />
        <Stat label="After the plan" value={pct(newOverall)} tone="good" />
      </div>

      <div className="flex rounded-xl bg-paper-dim p-1 text-sm font-medium">
        <button onClick={() => setAzeo(false)} className={`flex-1 rounded-lg py-2 ${!azeo ? 'bg-white shadow-sm' : 'text-ink-soft'}`}>
          Target %
        </button>
        <button onClick={() => setAzeo(true)} className={`flex-1 rounded-lg py-2 ${azeo ? 'bg-white shadow-sm' : 'text-ink-soft'}`}>
          AZEO
        </button>
      </div>
      {!azeo && <NumberField label="Target utilization per card" suffix="%" value={target} onChange={setTarget} hint="Under 10% is a common target for top scores; under 30% is the basic guideline." />}

      <div className="rounded-xl border border-line bg-white">
        <div className="border-b border-line px-3 py-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Pay this a few days before each statement closes
        </div>
        {plan.map((p) => (
          <div key={p.id} className="flex items-center justify-between border-b border-line px-3 py-2.5 text-sm last:border-0">
            <span>{p.name}</span>
            <span className="text-right tabular-nums">
              <span className="font-semibold">{money(p.pay)}</span>
              <span className="block text-xs text-ink-soft">reports {money(p.report)}</span>
            </span>
          </div>
        ))}
      </div>
      <Notice tone="tip">
        This is a pre-payment, not your bill. You still pay any remaining statement balance in full by the due date.
      </Notice>
    </div>
  )
}
