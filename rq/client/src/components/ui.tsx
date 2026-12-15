import type { BeliefSummary } from '../lib/api'
import { Link } from 'react-router-dom'
import { Archive, Check, ChevronRight, Sparkles } from 'lucide-react'

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null
  return <p className="rounded-lg border border-rose/30 bg-rose/10 px-3 py-2 text-sm text-rose">{error}</p>
}

export function Score({ value }: { value: number }) {
  const bars = 12
  const lit = Math.round((value / 100) * bars)
  return (
    <div className="plate p-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">Examined</p>
          <p className="mt-1 font-mono text-6xl font-bold leading-none text-mint tabular-nums">{value}</p>
        </div>
        <p className="max-w-[13rem] text-right text-xs leading-relaxed text-dim">
          How examined your desk is: each belief examined, answered, and settled. Not whether you were right.
        </p>
      </div>
      <div className="mt-4 flex gap-1.5" aria-hidden>
        {Array.from({ length: bars }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < lit ? 'bg-mint shadow-[0_0_10px_rgba(61,220,132,0.5)]' : 'bg-edge'}`} />
        ))}
      </div>
    </div>
  )
}

export function StatusChip({ b }: { b: BeliefSummary }) {
  if (b.status === 'filed') return <span className="chip !text-amber"><Archive size={11} /> Filed</span>
  if (b.status === 'held') return <span className="chip !text-mint"><Check size={11} /> Held</span>
  if (b.examinations > 0) return <span className="chip"><Sparkles size={11} /> Examined</span>
  return <span className="chip">Unexamined</span>
}

export function BeliefPlate({ b }: { b: BeliefSummary }) {
  return (
    <Link to={`/b/${b.id}`} className="plate group flex items-center gap-3 p-4 transition hover:border-mint-deep/60">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="chip !border-mint-deep/40 !text-bone">{b.subject}</span>
          <StatusChip b={b} />
          {b.sample && <span className="chip">Sample</span>}
        </div>
        <p className="text-[1.02rem] leading-snug text-bone">{b.text}</p>
      </div>
      <ChevronRight size={18} className="shrink-0 text-dim transition group-hover:translate-x-0.5 group-hover:text-mint" />
    </Link>
  )
}
