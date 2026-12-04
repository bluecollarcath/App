import { useState } from 'react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { money, pct } from '../../lib/format'

const benchmarks: [string, number][] = [
  ['Federal credit union PAL cap', 28],
  ['Military Lending Act cap', 36],
  ['Typical credit card', 24],
]

export default function TrueApr() {
  const [amount, setAmount] = useState(300)
  const [fee, setFee] = useState(45)
  const [days, setDays] = useState(14)
  const [rollovers, setRollovers] = useState(0)

  const apr = amount > 0 && days > 0 ? (fee / amount) * (365 / days) * 100 : NaN
  const totalFees = fee * (1 + rollovers)
  const totalDays = days * (1 + rollovers)
  const tone = apr > 36 ? 'bad' : apr > 18 ? 'gold' : 'good'

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Amount you receive" prefix="$" value={amount} onChange={setAmount} />
        <NumberField label="Fee / interest charged" prefix="$" value={fee} onChange={setFee} hint="Include every fee, tip or “membership”." />
        <NumberField label="Loan length" suffix="days" value={days} onChange={setDays} />
        <NumberField label="Times rolled over" value={rollovers} onChange={setRollovers} hint="Extensions for another fee" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="True APR" value={pct(apr, 0)} tone={tone} />
        <Stat
          label="Total fees paid"
          value={money(totalFees)}
          tone={totalFees >= amount ? 'bad' : 'ink'}
          sub={`over ${totalDays} days${totalFees >= amount ? ' — more than you borrowed' : ''}`}
        />
      </div>

      <div className="rounded-xl border border-line bg-white">
        <div className="border-b border-line px-3 py-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">Compare</div>
        {[['This loan', apr] as [string, number], ...benchmarks].map(([label, v]) => (
          <div key={label} className="px-3 py-2">
            <div className="flex justify-between text-sm">
              <span>{label}</span>
              <span className="font-semibold tabular-nums">{pct(v, 0)}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-dim">
              <div
                className={`h-full rounded-full ${label === 'This loan' ? (apr > 36 ? 'bg-risk' : 'bg-emerald') : 'bg-ink-soft/40'}`}
                style={{ width: `${Math.min(100, (v / Math.max(apr || 0, 40)) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {apr > 36 ? (
        <Notice tone="risk" title="This is usury-level pricing">
          Above 36% APR is the line many consumer advocates — and the Military Lending Act — treat as predatory. Look
          for a credit union loan, a payment plan with the bill you’re trying to cover, or help from a nonprofit credit
          counselor before signing.
        </Notice>
      ) : (
        <Notice tone="tip">Below 36% APR. Still compare it with a credit union and only borrow for something that can’t wait.</Notice>
      )}
    </div>
  )
}
