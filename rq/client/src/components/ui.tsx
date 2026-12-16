import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { MarkTile } from './Logo'

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null
  return <p className="border-l-[3px] border-tang bg-cream px-3.5 py-2.5 text-sm font-semibold leading-relaxed text-tang">{error}</p>
}

/** Website build: shown when the visitor's desk can't be opened (signed out, no access, offline). */
export function SiteProblem() {
  const { problem, refresh } = useAuth()
  return (
    <div className="space-y-4 py-6">
      <MarkTile size={56} />
      <h1 className="serif text-[2.2rem] font-semibold leading-tight">Your desk is not open yet.</h1>
      <p className="text-mute">{problem ?? 'Opening your desk…'}</p>
      <button onClick={() => refresh()} className="btn btn-line">Try again</button>
    </div>
  )
}

export function PageHead({ kicker, title, children }: { kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div>
      <p className="kicker">{kicker}</p>
      <h1 className="serif mt-1 text-[2.4rem] font-semibold leading-[1.05] tracking-tight">{title}</h1>
      {children && <p className="mt-3 max-w-lg leading-relaxed text-mute">{children}</p>}
    </div>
  )
}

export function statusText(b: BeliefSummary): string {
  if (b.status === 'filed') return 'Filed'
  if (b.status === 'held') return 'Held'
  if (b.examinations > 0) return 'Examined'
  return 'Not yet examined'
}

/** How examined the desk is, said in a sentence with one thin line under it. */
export function DeskStatus({ score, count, examined }: { score: number; count: number; examined: number }) {
  return (
    <div className="border-y border-line py-4">
      <p className="serif text-lg leading-snug">
        {count === 0 ? (
          'Nothing on your desk yet.'
        ) : (
          <>
            You’ve examined <span className="text-tang">{examined} of {count}</span> belief{count === 1 ? '' : 's'}. Your desk is{' '}
            <span className="text-tang">{score}%</span> worked through.
          </>
        )}
      </p>
      <div className="mt-3 h-[3px] bg-line" aria-hidden>
        <div className="h-full bg-plum transition-all" style={{ width: `${score}%` }} />
      </div>
      <p className="mt-2 text-xs text-mute">Examined, answered and settled. Not a score for being right.</p>
    </div>
  )
}

/** One belief as a line in the record: the sentence, then a quiet meta line. */
export function BeliefRow({ b }: { b: BeliefSummary }) {
  return (
    <Link to={`/b/${b.id}`} className="group block border-b border-line py-5">
      <p className="serif text-[1.35rem] leading-snug transition-colors group-hover:text-tang">{b.text}</p>
      <p className="meta mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span>No. {b.no}</span>
        <span aria-hidden>·</span>
        <span>{b.subject}</span>
        <span aria-hidden>·</span>
        <span className={b.examinations > 0 || b.status !== 'desk' ? 'text-plum' : ''}>{statusText(b)}</span>
        {b.sample && (
          <>
            <span aria-hidden>·</span>
            <span>Sample</span>
          </>
        )}
      </p>
    </Link>
  )
}
