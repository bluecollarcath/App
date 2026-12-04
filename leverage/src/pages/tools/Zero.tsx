import { useState } from 'react'
import { NumberField, Notice, Stat } from '../../components/ui'
import { simulatePayoff, simulateTransfer } from '../../lib/finance'
import { money, months } from '../../lib/format'

export default function Zero() {
  const [mode, setMode] = useState<'debt' | 'arb'>('debt')
  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-paper-dim p-1 text-sm font-medium">
        <button onClick={() => setMode('debt')} className={`flex-1 rounded-lg py-2 ${mode === 'debt' ? 'bg-white shadow-sm' : 'text-ink-soft'}`}>
          Escape expensive debt
        </button>
        <button onClick={() => setMode('arb')} className={`flex-1 rounded-lg py-2 ${mode === 'arb' ? 'bg-white shadow-sm' : 'text-ink-soft'}`}>
          0% arbitrage
        </button>
      </div>
      {mode === 'debt' ? <Debt /> : <Arb />}
    </div>
  )
}

function Debt() {
  const [balance, setBalance] = useState(6000)
  const [apr, setApr] = useState(24)
  const [fee, setFee] = useState(3)
  const [promo, setPromo] = useState(15)
  const [postApr, setPostApr] = useState(24)
  const [monthly, setMonthly] = useState(425)

  const stay = simulatePayoff(balance, apr, () => monthly)
  const move = simulateTransfer(balance, fee, promo, postApr, monthly)
  const needed = (balance * (1 + fee / 100)) / Math.max(1, promo)
  const saved = stay.interest - move.interest

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Current balance" prefix="$" value={balance} onChange={setBalance} />
        <NumberField label="Current APR" suffix="%" step={0.1} value={apr} onChange={setApr} />
        <NumberField label="Transfer fee" suffix="%" step={0.5} value={fee} onChange={setFee} />
        <NumberField label="0% promo length" suffix="months" value={promo} onChange={setPromo} />
        <NumberField label="APR after promo" suffix="%" step={0.1} value={postApr} onChange={setPostApr} />
        <NumberField label="You’ll pay monthly" prefix="$" value={monthly} onChange={setMonthly} />
      </div>
      <Notice tone={monthly >= needed ? 'tip' : 'risk'} title={`Pay at least ${money(Math.ceil(needed))}/mo to finish inside the promo`}>
        {monthly >= needed
          ? 'Your plan clears the balance before the 0% period ends. Set it as an automatic payment.'
          : `At ${money(monthly)}/mo you’ll still owe money when the promo ends, and it starts accruing ${postApr}% interest.`}
      </Notice>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Keep it where it is" value={Number.isFinite(stay.interest) ? money(stay.interest) : 'never'} tone="bad" sub={`interest · ${months(stay.months)}`} />
        <Stat label="Transfer to 0%" value={Number.isFinite(move.interest) ? money(move.interest) : 'never'} tone="good" sub={`fee + interest · ${months(move.months)}`} />
      </div>
      {Number.isFinite(saved) && saved > 0 && (
        <Stat label="You keep" value={money(saved)} tone="gold" sub="that would have gone to the bank" />
      )}
      <Notice tone="risk" title="Don’t refill the old card">
        The #1 way balance transfers fail: the old card gets paid off, then slowly filled up again. Now there are two
        balances. Put the old card in a drawer (don’t close it — that hurts your score).
      </Notice>
    </>
  )
}

function Arb() {
  const [amount, setAmount] = useState(5000)
  const [promo, setPromo] = useState(15)
  const [fee, setFee] = useState(0)
  const [apy, setApy] = useState(4)
  const [tax, setTax] = useState(22)

  // Pay down evenly from savings each month: savings balance falls with the card balance.
  let even = 0
  for (let m = 0; m < promo; m++) even += amount * (1 - m / promo) * (apy / 100 / 12)
  // Keep it all in savings and pay it off in one lump at the end (minimums are tiny but still owed — assume from income).
  const lump = amount * (apy / 100) * (promo / 12)
  const feeCost = amount * (fee / 100)
  const afterTax = (x: number) => x * (1 - tax / 100) - feeCost

  return (
    <>
      <Notice tone="risk" title="Read this first">
        This only makes sense at the “Leverage Ready” stage. You put normal spending on a 0% card, keep the cash in
        savings, and pay the card off before the promo ends. If that cash gets spent, you’ve just created debt.
      </Notice>
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Amount on 0%" prefix="$" value={amount} onChange={setAmount} />
        <NumberField label="Promo length" suffix="months" value={promo} onChange={setPromo} />
        <NumberField label="Fee (0 for purchase promos)" suffix="%" step={0.5} value={fee} onChange={setFee} />
        <NumberField label="Savings APY" suffix="%" step={0.1} value={apy} onChange={setApy} />
      </div>
      <NumberField label="Your tax rate on interest" suffix="%" value={tax} onChange={setTax} hint="Savings interest is taxed as ordinary income." />
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Pay down evenly" value={money(afterTax(even))} tone={afterTax(even) > 0 ? 'good' : 'bad'} sub="net, after tax & fee" />
        <Stat label="Lump sum at the end" value={money(afterTax(lump))} tone={afterTax(lump) > 0 ? 'good' : 'bad'} sub="net, after tax & fee" />
      </div>
      <Notice tone="example" title="Is it worth it?">
        Compare the net gain to the risks: a higher reported balance can lower your score while it’s outstanding, a
        missed payment can end the promo early, and you must hit the deadline exactly. Many wealthy people skip this
        and spend the effort on sign-up bonuses or a better savings rate instead.
      </Notice>
    </>
  )
}
