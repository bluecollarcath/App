import { useState } from 'react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { money, pct } from '../../lib/format'

export default function Spread() {
  const [cash, setCash] = useState(10000)
  const [borrowed, setBorrowed] = useState(10000)
  const [rate, setRate] = useState(8)
  const [expected, setExpected] = useState(9)
  const [bad, setBad] = useState(-20)

  const total = cash + borrowed
  const interest = borrowed * (rate / 100)
  const roe = (r: number) => ((total * r) / 100 - interest) / Math.max(1, cash) * 100
  const breakeven = total ? (interest / total) * 100 : 0
  const wipeout = total ? ((interest - cash) / total) * 100 : 0
  const scenarios = Array.from(new Set([bad, -10, 0, breakeven, expected, expected + 6])).sort((a, b) => a - b)
  const maxAbs = Math.max(...scenarios.map((r) => Math.max(Math.abs(r), Math.abs(roe(r)))), 1)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Your own cash" prefix="$" value={cash} onChange={setCash} />
        <NumberField label="Borrowed" prefix="$" value={borrowed} onChange={setBorrowed} />
        <NumberField label="Borrowing rate" suffix="%" step={0.1} value={rate} onChange={setRate} />
        <NumberField label="Expected return" suffix="%/yr" step={0.5} value={expected} onChange={setExpected} />
      </div>
      <NumberField label="A bad year" suffix="%" step={1} value={bad} onChange={setBad} hint="Stocks have fallen 30–50% in severe downturns; real estate has fallen 20–30%+." />

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Expected spread" value={pct(expected - rate)} tone={expected - rate > 2 ? 'good' : 'bad'} sub="return minus borrowing cost" />
        <Stat label="Break-even return" value={pct(breakeven)} sub="just to cover interest" />
      </div>

      <div className="rounded-xl border border-line bg-white p-3">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">Return on your cash, one year</div>
        <div className="mb-2 flex gap-4 text-xs">
          <span className="flex items-center gap-1"><span className="h-2 w-3 rounded bg-ink-soft/40" /> No borrowing</span>
          <span className="flex items-center gap-1"><span className="h-2 w-3 rounded bg-emerald" /> With borrowing</span>
        </div>
        {scenarios.map((r) => (
          <div key={r} className="mb-2 last:mb-0">
            <div className="flex justify-between text-xs">
              <span>Asset returns {pct(r, 1)}</span>
              <span className={`font-semibold tabular-nums ${roe(r) < 0 ? 'text-risk' : 'text-emerald'}`}>
                {roe(r) < -100 ? 'lose more than everything' : `${pct(roe(r), 1)} · ${money((roe(r) / 100) * cash)}`}
              </span>
            </div>
            <Bar v={r} max={maxAbs} cls="bg-ink-soft/40" />
            <Bar v={roe(r)} max={maxAbs} cls={roe(r) < 0 ? 'bg-risk' : 'bg-emerald'} />
          </div>
        ))}
      </div>

      <Notice tone="risk" title={`Wipe-out point: ${pct(wipeout, 1)}`}>
        If the asset falls {pct(Math.abs(wipeout), 1)} in a year, your entire {money(cash)} is gone; any further drop means you
        owe more than the assets are worth. If a lender can force a sale before then (a margin call), you could lose it with a smaller drop.
      </Notice>
      {expected - rate < 2 && (
        <Notice tone="example" title="Thin spread">
          A spread under ~2 points rarely compensates for the extra risk. The wealthy look for wide, durable spreads —
          or don’t borrow.
        </Notice>
      )}
    </div>
  )
}

function Bar({ v, max, cls }: { v: number; max: number; cls: string }) {
  const w = Math.min(50, (Math.abs(v) / max) * 50)
  return (
    <div className="relative mt-0.5 h-2 rounded-full bg-paper-dim">
      <div className="absolute top-0 h-full w-px bg-ink-soft/50" style={{ left: '50%' }} />
      <div className={`absolute top-0 h-full rounded-full ${cls}`} style={v >= 0 ? { left: '50%', width: `${w}%` } : { right: '50%', width: `${w}%` }} />
    </div>
  )
}
