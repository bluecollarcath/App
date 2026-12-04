import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Sparkles } from 'lucide-react'
import { useSubscription } from '../lib/subscription'

export function LockBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gold-pale px-2 py-0.5 text-[11px] font-semibold text-gold">
      <Lock size={10} /> Premium
    </span>
  )
}

/** Renders children for subscribers; otherwise a teaser and an upgrade prompt. */
export function PremiumGate({ locked, what, children }: { locked: boolean; what: string; children: ReactNode }) {
  const { premium } = useSubscription()
  if (!locked || premium) return <>{children}</>
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-gold/40 bg-gradient-to-b from-gold-pale to-paper px-6 py-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-dark text-gold-light">
        <Sparkles size={22} />
      </div>
      <h3 className="font-serif text-lg font-semibold">{what} is part of Leverage Premium</h3>
      <p className="max-w-xs text-sm text-ink-soft">
        Unlock the full playbook — credit card strategy, OPM, real estate, tax moves — plus every calculator.
      </p>
      <Link to="/premium" className="mt-1 rounded-full bg-emerald px-5 py-2.5 text-sm font-semibold text-white active:bg-emerald-dark">
        See Premium
      </Link>
    </div>
  )
}
