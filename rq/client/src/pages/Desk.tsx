import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { api, type BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { BeliefRow, DeskStatus, ErrorNote, PageHead } from '../components/ui'

export default function Desk() {
  const { account } = useAuth()
  const [all, setAll] = useState<BeliefSummary[] | null>(null)
  const [score, setScore] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api<{ beliefs: BeliefSummary[]; score: number }>('/beliefs')
      .then((r) => {
        setAll(r.beliefs)
        setScore(r.score)
      })
      .catch((e) => setError(e.message))
  }, [])

  const onDesk = all?.filter((b) => b.status !== 'filed') ?? null
  const examined = all?.filter((b) => b.examinations > 0).length ?? 0

  return (
    <div className="space-y-7">
      <PageHead kicker="your desk" title={account?.name ? `Good to see you, ${account.name.split(' ')[0]}.` : 'Your desk.'} />
      <DeskStatus score={score} count={all?.length ?? 0} examined={examined} />
      <Link to="/new" className="btn btn-ink w-full !py-4 text-base">
        <Plus size={19} strokeWidth={2.5} /> New belief
      </Link>
      <ErrorNote error={error} />
      {onDesk && onDesk.length === 0 && (
        <p className="serif py-6 text-center text-lg italic text-mute">Your desk is clear. Write a belief to begin.</p>
      )}
      <div className="border-t border-line">
        {onDesk?.map((b) => <BeliefRow key={b.id} b={b} />)}
      </div>
      {onDesk && onDesk.some((b) => b.sample && b.examinations === 0) && (
        <p className="text-sm text-mute">
          Try a sample: open one and tap <span className="font-bold text-plum">Examine this belief</span>. It’s free.
        </p>
      )}
    </div>
  )
}
