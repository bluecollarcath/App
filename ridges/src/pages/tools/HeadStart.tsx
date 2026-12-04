import { useState } from 'react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { money } from '../../lib/format'

/** Value at each age, contributing monthly from `startAge` until `stopAge`, then letting it grow. */
function projection(initial: number, monthly: number, startAge: number, stopAge: number, ratePct: number, toAge: number) {
  const r = ratePct / 100 / 12
  const values: Record<number, number> = {}
  let v = initial
  for (let age = startAge; age < toAge; age++) {
    for (let m = 0; m < 12; m++) v = v * (1 + r) + (age < stopAge ? monthly : 0)
    values[age + 1] = v
  }
  return values
}

const MILESTONES = [18, 25, 35, 50, 65]

export default function HeadStart() {
  const [initial, setInitial] = useState(1000)
  const [monthly, setMonthly] = useState(100)
  const [startAge, setStartAge] = useState(0)
  const [stopAge, setStopAge] = useState(18)
  const [rate, setRate] = useState(7)
  const [inflation, setInflation] = useState(3)

  const start = Math.max(0, Math.min(startAge, 64))
  const values = projection(initial, monthly, start, Math.max(start, stopAge), rate, 65)
  const contributed = initial + monthly * 12 * Math.max(0, stopAge - start)
  const milestones = MILESTONES.filter((a) => a > start)
  const max = Math.max(...milestones.map((a) => values[a] ?? 0), 1)
  const real = (v: number, age: number) => v / Math.pow(1 + inflation / 100, age - start)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Starting gift" prefix="$" value={initial} onChange={setInitial} hint="e.g. a $1,000 deposit" />
        <NumberField label="Monthly" prefix="$" value={monthly} onChange={setMonthly} />
        <NumberField label="Child’s age now" suffix="yrs" value={startAge} onChange={setStartAge} />
        <NumberField label="Stop adding at age" suffix="yrs" value={stopAge} onChange={setStopAge} />
        <NumberField label="Assumed return" suffix="%/yr" step={0.5} value={rate} onChange={setRate} />
        <NumberField label="Inflation" suffix="%/yr" step={0.5} value={inflation} onChange={setInflation} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="You put in" value={money(contributed)} />
        <Stat label="Worth at 65, untouched" value={money(values[65] ?? 0)} tone="gold" sub={`≈ ${money(real(values[65] ?? 0, 65))} in today’s dollars`} />
      </div>

      <div className="rounded-xl border border-line bg-white p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">If the money is left to grow</div>
        {milestones.map((age) => (
          <div key={age} className="mb-2 last:mb-0">
            <div className="flex justify-between text-sm">
              <span>Age {age}</span>
              <span className="font-semibold tabular-nums">
                {money(values[age])} <span className="text-xs font-normal text-ink-soft">({money(real(values[age], age))} today)</span>
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-dim">
              <div className="h-full rounded-full bg-emerald" style={{ width: `${(values[age] / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <Notice tone="tip" title="Time beats amount">
        Starting at birth instead of age 10 gives the money a decade more to compound, often worth more than doubling
        the monthly amount later. Pair this with the right account: a 529 for school, a custodial Roth IRA once
        they earn.
      </Notice>
      <Notice tone="example">
        Illustration only. Investment returns vary and can be negative, especially over short periods.
      </Notice>
    </div>
  )
}
