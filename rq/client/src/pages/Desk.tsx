import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { api, type BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { BeliefPlate, ErrorNote, Score } from '../components/ui'

export default function Desk() {
  const { account } = useAuth()
  const [beliefs, setBeliefs] = useState<BeliefSummary[] | null>(null)
  const [score, setScore] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api<{ beliefs: BeliefSummary[]; score: number }>('/beliefs')
      .then((r) => {
        setBeliefs(r.beliefs.filter((b) => b.status !== 'filed'))
        setScore(r.score)
      })
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-dim">Your desk</p>
        <h1 className="text-2xl font-bold tracking-tight">{account ? `Good to see you, ${account.name.split(' ')[0]}.` : 'Desk'}</h1>
      </div>
      <Score value={score} />
      <Link to="/new" className="btn btn-primary w-full !py-3.5 text-base">
        <Plus size={20} /> New belief
      </Link>
      <ErrorNote error={error} />
      {beliefs && beliefs.length === 0 && (
        <p className="plate p-6 text-center text-dim">Your desk is clear. Write a belief to begin.</p>
      )}
      <div className="space-y-2.5">
        {beliefs?.map((b) => <BeliefPlate key={b.id} b={b} />)}
      </div>
      {beliefs && beliefs.some((b) => b.sample && b.examinations === 0) && (
        <p className="text-center text-sm text-dim">Try a sample: open one and tap <span className="text-bone">Examine this belief</span>. It’s free.</p>
      )}
    </div>
  )
}
