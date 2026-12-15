import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { api, type BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { BeliefRow, DeskStatus, ErrorNote, PageHead } from '../components/ui'

export default function Desk() {
  const { account } = useAuth()
  const [beliefs, setBeliefs] = useState<BeliefSummary[] | null>(null)
  const [total, setTotal] = useState(0)
  const [score, setScore] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api<{ beliefs: BeliefSummary[]; score: number }>('/beliefs')
      .then((r) => {
        setTotal(r.beliefs.length)
        setBeliefs(r.beliefs.filter((b) => b.status !== 'filed'))
        setScore(r.score)
      })
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div className="space-y-6">
      <PageHead kicker="Desk" title={account ? `${account.name.split(' ')[0]}’s desk` : 'Desk'} />
      <DeskStatus score={score} count={total} />
      <Link to="/new" className="btn btn-red w-full !py-4">
        <Plus size={17} strokeWidth={2.5} /> New belief
      </Link>
      <ErrorNote error={error} />
      {beliefs && beliefs.length === 0 && (
        <p className="border border-dashed border-rule p-6 text-center text-dim">Nothing on the desk. Write a belief to begin.</p>
      )}
      <div className="border-t border-rule">
        {beliefs?.map((b) => <BeliefRow key={b.id} b={b} />)}
      </div>
      {beliefs && beliefs.some((b) => b.sample && b.examinations === 0) && (
        <p className="font-mono text-xs leading-relaxed text-dim">
          → Try a sample: open one and press <span className="text-bone">Examine this belief</span>. Free.
        </p>
      )}
    </div>
  )
}
