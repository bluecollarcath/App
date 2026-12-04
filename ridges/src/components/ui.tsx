import type { ReactNode } from 'react'
import type { RiskLevel } from '../data/types'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white p-4 shadow-sm ${className}`}>{children}</div>
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wider text-ink-soft first:mt-0">{children}</h2>
}

const riskStyles: Record<RiskLevel, [string, string]> = {
  foundation: ['Foundation', 'bg-emerald-light text-emerald-dark'],
  low: ['Low risk', 'bg-emerald-light text-emerald-dark'],
  medium: ['Medium risk', 'bg-gold-pale text-gold'],
  high: ['High risk', 'bg-risk-pale text-risk'],
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const [label, cls] = riskStyles[risk]
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{label}</span>
}

export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  hint,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  prefix?: string
  suffix?: string
  step?: number
  hint?: string
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="mt-1 flex items-center rounded-xl border border-line bg-white px-3 focus-within:border-emerald">
        {prefix && <span className="text-ink-soft">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          step={step}
          className="w-full bg-transparent px-1 py-2.5 text-base outline-none"
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
        />
        {suffix && <span className="whitespace-nowrap text-sm text-ink-soft">{suffix}</span>}
      </div>
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  )
}

export function Stat({ label, value, tone = 'ink', sub }: { label: string; value: string; tone?: 'ink' | 'good' | 'bad' | 'gold'; sub?: string }) {
  const color = { ink: 'text-ink', good: 'text-emerald', bad: 'text-risk', gold: 'text-gold' }[tone]
  return (
    <div className="rounded-xl bg-paper-dim/60 p-3">
      <div className="text-xs text-ink-soft">{label}</div>
      <div className={`mt-0.5 text-xl font-semibold tabular-nums ${color}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-soft">{sub}</div>}
    </div>
  )
}

export function Notice({ tone, title, children }: { tone: 'tip' | 'risk' | 'example'; title?: string; children: ReactNode }) {
  const cls = {
    tip: 'border-emerald/30 bg-emerald-light/60 text-emerald-dark',
    risk: 'border-risk/30 bg-risk-pale text-risk',
    example: 'border-gold/30 bg-gold-pale text-ink',
  }[tone]
  return (
    <div className={`rounded-xl border p-3 text-sm leading-relaxed ${cls}`}>
      {title && <div className="mb-0.5 font-semibold">{title}</div>}
      {children}
    </div>
  )
}

export function Disclaimer() {
  return (
    <p className="mt-8 text-center text-[11px] leading-relaxed text-ink-soft/80">
      Educational content only — not financial, tax, or legal advice. Rates, rules and limits change; verify with
      your card issuer, lender, or a licensed professional before acting.
    </p>
  )
}
