import { useState } from 'react'
import { Notice, Stat } from '../../components/ui'
import { money } from '../../lib/format'

const categories = ['Groceries', 'Dining', 'Gas', 'Travel', 'Online shopping', 'Everything else'] as const
type Cat = (typeof categories)[number]
type CardCfg = { name: string; fee: number; rates: Record<Cat, number> }

const flat = (r: number) => Object.fromEntries(categories.map((c) => [c, r])) as Record<Cat, number>

export default function Rewards() {
  const [spend, setSpend] = useState<Record<Cat, number>>({
    Groceries: 600,
    Dining: 300,
    Gas: 150,
    Travel: 100,
    'Online shopping': 200,
    'Everything else': 700,
  })
  const [a, setA] = useState<CardCfg>({ name: 'Card A', fee: 0, rates: flat(2) })
  const [b, setB] = useState<CardCfg>({
    name: 'Card B',
    fee: 95,
    rates: { Groceries: 4, Dining: 4, Gas: 2, Travel: 2, 'Online shopping': 1, 'Everything else': 1 },
  })

  const value = (card: CardCfg) => categories.reduce((s, c) => s + spend[c] * 12 * (card.rates[c] / 100), 0) - card.fee
  const combo =
    categories.reduce((s, c) => s + spend[c] * 12 * (Math.max(a.rates[c], b.rates[c]) / 100), 0) - a.fee - b.fee
  const va = value(a)
  const vb = value(b)
  const best = Math.max(va, vb, combo)

  const cell = 'w-full rounded-lg border border-line bg-white px-2 py-1.5 text-right tabular-nums outline-none focus:border-emerald'
  const num = (v: number, set: (n: number) => void) => (
    <input type="number" inputMode="decimal" className={cell} value={v} onChange={(e) => set(Number(e.target.value) || 0)} />
  )

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="grid grid-cols-[1fr_5.5rem_4rem_4rem] items-center gap-2 border-b border-line bg-paper-dim/60 px-3 py-2 text-xs font-semibold text-ink-soft">
          <span>Category</span>
          <span className="text-right">$ / month</span>
          <span className="text-right">Card A</span>
          <span className="text-right">Card B</span>
        </div>
        {categories.map((c) => (
          <div key={c} className="grid grid-cols-[1fr_5.5rem_4rem_4rem] items-center gap-2 border-b border-line px-3 py-1.5 text-sm last:border-0">
            <span>{c}</span>
            {num(spend[c], (n) => setSpend({ ...spend, [c]: n }))}
            {num(a.rates[c], (n) => setA({ ...a, rates: { ...a.rates, [c]: n } }))}
            {num(b.rates[c], (n) => setB({ ...b, rates: { ...b.rates, [c]: n } }))}
          </div>
        ))}
        <div className="grid grid-cols-[1fr_5.5rem_4rem_4rem] items-center gap-2 bg-paper-dim/60 px-3 py-1.5 text-sm">
          <span className="font-medium">Annual fee ($)</span>
          <span />
          {num(a.fee, (n) => setA({ ...a, fee: n }))}
          {num(b.fee, (n) => setB({ ...b, fee: n }))}
        </div>
      </div>
      <p className="text-xs text-ink-soft">Card columns are reward rates in %. Edit them to match real cards you’re considering.</p>

      <div className="grid grid-cols-3 gap-2">
        <Stat label={a.name} value={money(va)} tone={va === best ? 'good' : 'ink'} sub="per year" />
        <Stat label={b.name} value={money(vb)} tone={vb === best ? 'good' : 'ink'} sub="per year" />
        <Stat label="Use both" value={money(combo)} tone={combo === best ? 'good' : 'ink'} sub="best card each time" />
      </div>
      <Notice tone="tip" title="How the wealthy do it">
        Pick the simplest setup that’s within ~$50/yr of the best. Fewer cards = fewer mistakes. And always weigh perks
        you’ll really use (travel credits, insurance) — not ones you’d have to change your life for.
      </Notice>
    </div>
  )
}
