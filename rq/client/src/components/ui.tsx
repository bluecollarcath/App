import type { BeliefSummary } from '../lib/api'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null
  return (
    <p className="border-l-2 border-red bg-red/5 px-3 py-2 font-mono text-xs leading-relaxed text-red">{error}</p>
  )
}

/** File number, e.g. 004. */
export function fileNo(n: number) {
  return String(n).padStart(3, '0')
}

/**
 * How examined the desk is, as a line on a file cover rather than a dashboard:
 * a count and a row of tick marks.
 */
export function DeskStatus({ score, count }: { score: number; count: number }) {
  const ticks = 20
  const filled = Math.round((score / 100) * ticks)
  return (
    <div className="border-y border-rule py-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="label">{count} on file</span>
        <span className="label">
          Examined <span className="text-bone">{score}%</span>
        </span>
      </div>
      <div className="mt-2.5 flex gap-[3px]" aria-hidden>
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i} className={`h-3 flex-1 ${i < filled ? 'bg-red' : 'border border-rule'}`} />
        ))}
      </div>
      <p className="mt-2 font-mono text-[0.68rem] leading-relaxed text-dim">
        Examined, answered, settled. Not whether you were right.
      </p>
    </div>
  )
}

export function StatusTag({ b }: { b: BeliefSummary }) {
  if (b.status === 'filed') return <span className="tag tag-red">Filed</span>
  if (b.status === 'held') return <span className="tag tag-bone">Held</span>
  if (b.examinations > 0) return <span className="tag tag-bone">Examined</span>
  return <span className="tag">Open</span>
}

/** One belief as a ledger row: file number, markings, the sentence. */
export function BeliefRow({ b }: { b: BeliefSummary }) {
  return (
    <Link to={`/b/${b.id}`} className="group flex gap-4 border-b border-rule py-4 transition-colors hover:bg-sheet">
      <span className="w-9 shrink-0 pt-0.5 font-mono text-xs text-red">{fileNo(b.no)}</span>
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="tag">{b.subject}</span>
          <StatusTag b={b} />
          {b.sample && <span className="tag">Sample</span>}
        </div>
        <p className="text-[1.05rem] font-medium leading-snug text-bone">{b.text}</p>
      </div>
      <ArrowUpRight size={18} className="mt-0.5 shrink-0 text-dim transition group-hover:text-red" />
    </Link>
  )
}

/** A page heading in the file style: small mono kicker, big plain title. */
export function PageHead({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div>
      <p className="label text-red">{kicker}</p>
      <h1 className="mt-1.5 text-3xl font-bold tracking-tight">{title}</h1>
      {children && <p className="mt-2 max-w-lg leading-relaxed text-dim">{children}</p>}
    </div>
  )
}
