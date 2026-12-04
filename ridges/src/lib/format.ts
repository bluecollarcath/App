const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function money(n: number, cents = false) {
  if (!Number.isFinite(n)) return '—'
  return (cents ? usd2 : usd0).format(n)
}

export function pct(n: number, digits = 1) {
  if (!Number.isFinite(n)) return '—'
  return `${n.toFixed(digits)}%`
}

export function months(n: number) {
  if (!Number.isFinite(n)) return 'never'
  const y = Math.floor(n / 12)
  const m = Math.round(n % 12)
  if (y === 0) return `${m} mo`
  if (m === 0) return `${y} yr`
  return `${y} yr ${m} mo`
}
