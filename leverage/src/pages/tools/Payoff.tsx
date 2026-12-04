import { useState } from 'react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { minimumPayment, simulatePayoff } from '../../lib/finance'
import { money, months } from '../../lib/format'

export default function Payoff() {
  const [balance, setBalance] = useState(5000)
  const [apr, setApr] = useState(24)
  const [payment, setPayment] = useState(250)

  const mine = simulatePayoff(balance, apr, () => payment)
  const min = simulatePayoff(balance, apr, minimumPayment)
  const plus = simulatePayoff(balance, apr, () => payment + 100)
  const firstMonthInterest = balance * (apr / 100 / 12)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Balance" prefix="$" value={balance} onChange={setBalance} />
        <NumberField label="APR" suffix="%" step={0.1} value={apr} onChange={setApr} />
      </div>
      <NumberField
        label="What you can pay each month"
        prefix="$"
        value={payment}
        onChange={setPayment}
        hint={`This month’s interest alone is ${money(firstMonthInterest, true)}.`}
      />

      {!Number.isFinite(mine.months) ? (
        <Notice tone="risk" title="This payment never pays it off">
          {money(payment)} a month doesn’t even cover the interest. You need to pay more than {money(firstMonthInterest, true)}{' '}
          just to start making progress.
        </Notice>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Debt-free in" value={months(mine.months)} tone="good" />
          <Stat label="Interest you’ll pay" value={money(mine.interest)} tone="bad" />
        </div>
      )}

      <div className="rounded-xl border border-line bg-white">
        <Row label="Paying only the minimum" sub="1% + interest, $25 floor" r={min} />
        <Row label={`Paying ${money(payment)}/mo`} r={mine} />
        <Row label={`Paying ${money(payment + 100)}/mo`} sub="+$100 a month" r={plus} />
      </div>

      {Number.isFinite(mine.interest) && Number.isFinite(plus.interest) && (
        <Notice tone="tip" title="The guaranteed return">
          Adding $100 a month saves {money(mine.interest - plus.interest)} in interest. Paying off a {apr}% card is a
          risk-free {apr}% return — better than almost any investment.
        </Notice>
      )}
      <Notice tone="example" title="Next step">
        Moving this balance to a 0% APR card can cut the interest to just a transfer fee — if you can clear it before
        the promo ends. Try the 0% APR Planner.
      </Notice>
    </div>
  )
}

function Row({ label, sub, r }: { label: string; sub?: string; r: { months: number; interest: number } }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 last:border-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {sub && <div className="text-xs text-ink-soft">{sub}</div>}
      </div>
      <div className="text-right text-sm tabular-nums">
        <div>{months(r.months)}</div>
        <div className="text-xs text-risk">{Number.isFinite(r.interest) ? `${money(r.interest)} interest` : 'never paid off'}</div>
      </div>
    </div>
  )
}
