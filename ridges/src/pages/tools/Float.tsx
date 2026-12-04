import { useState } from 'react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { money } from '../../lib/format'
import { floatEdge } from '../../lib/calculators'

export default function Float() {
  const [spend, setSpend] = useState(2500)
  const [cycle, setCycle] = useState(30)
  const [grace, setGrace] = useState(25)
  const [apy, setApy] = useState(4)
  const [rewards, setRewards] = useState(2)

  const { avgFloatDays: avgFloat, avgFloatBalance, interest, rewards: reward } = floatEdge({
    monthlySpend: spend,
    cycleDays: cycle,
    graceDays: grace,
    apyPct: apy,
    rewardsPct: rewards,
  })

  return (
    <div className="space-y-4">
      <NumberField label="Monthly spending you put on the card" prefix="$" value={spend} onChange={setSpend} hint="Only spending you’d do anyway — groceries, gas, bills, subscriptions." />
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Billing cycle" suffix="days" value={cycle} onChange={setCycle} />
        <NumberField label="Grace period" suffix="days" value={grace} onChange={setGrace} hint="21+ days in the U.S." />
        <NumberField label="Savings APY" suffix="%" step={0.1} value={apy} onChange={setApy} hint="Check current rates" />
        <NumberField label="Card rewards" suffix="%" step={0.1} value={rewards} onChange={setRewards} />
      </div>

      <div className="rounded-xl border border-line bg-white p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">How long the bank fronts your money</div>
        <FloatBar label="Bought the day before closing" days={grace} max={cycle + grace} />
        <FloatBar label="Average purchase" days={avgFloat} max={cycle + grace} />
        <FloatBar label="Bought the day after closing" days={cycle + grace} max={cycle + grace} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Cash kept working, on average" value={money(avgFloatBalance)} />
        <Stat label="Interest earned / yr" value={money(interest)} tone="good" sub="before tax" />
        <Stat label="Rewards / yr" value={money(reward)} tone="good" />
        <Stat label="Total edge / yr" value={money(interest + reward)} tone="gold" sub="vs paying with debit" />
      </div>

      <Notice tone="risk" title="Only works if">
        You pay the full statement balance every month, automatically. A single month of carried balance at ~24% APR on{' '}
        {money(spend)} costs about {money(spend * 0.02)} — wiping out roughly {Math.max(1, Math.round((spend * 0.02) / Math.max(1, (interest + reward) / 12)))} month(s) of edge.
      </Notice>
    </div>
  )
}

function FloatBar({ label, days, max }: { label: string; days: number; max: number }) {
  return (
    <div className="mb-2 last:mb-0">
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{Math.round(days)} days</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-dim">
        <div className="h-full rounded-full bg-emerald" style={{ width: `${Math.min(100, (days / max) * 100)}%` }} />
      </div>
    </div>
  )
}
