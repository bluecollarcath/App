import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { api, ApiError, type Account, type BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ErrorNote } from '../components/ui'

const MAX = 280
const PROMPTS = ['Remote work is…', 'The best way to save money is…', 'People change when…', 'Social media has made…']

export default function NewBelief() {
  const { account, setAccount } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cost = account?.entitlements.beliefCost ?? 1

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const r = await api<{ belief: BeliefSummary; account: Account }>('/beliefs', {
        method: 'POST',
        body: JSON.stringify({ text }),
      })
      setAccount(r.account)
      navigate(`/b/${r.belief.id}`, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError && err.code === 'credits' ? `${err.message}` : (err as Error).message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <button type="button" onClick={() => navigate(-1)} className="label inline-flex items-center gap-1.5 hover:text-bone">
        <ArrowLeft size={14} /> Back
      </button>
      <div>
        <p className="label text-red">New file</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">New belief</h1>
        <p className="mt-1 text-dim">One sentence. Write what you actually think, not what sounds safe.</p>
      </div>
      <div className="sheet">
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          rows={4}
          placeholder="e.g. Working from home makes people less productive."
          className="w-full resize-none bg-transparent p-4 text-xl font-medium leading-snug text-bone outline-none placeholder:text-dim"
        />
        <div className="label flex items-center justify-between border-t border-rule px-4 py-2.5">
          <span>{account?.owner ? 'Owner: no credits used' : `Costs ${cost} credit · you have ${account?.credits ?? 0}`}</span>
          <span className={text.length > MAX - 20 ? 'text-red' : ''}>{text.length}/{MAX}</span>
        </div>
      </div>
      {!text && (
        <div className="flex flex-wrap gap-2">
          {PROMPTS.map((p) => (
            <button key={p} type="button" onClick={() => setText(p.replace('…', ' '))} className="tag hover:border-dim hover:text-bone">{p}</button>
          ))}
        </div>
      )}
      <ErrorNote error={error} />
      <button className="btn btn-red w-full !py-4" disabled={busy || text.trim().length < 4}>
        {busy ? 'Putting it on your desk…' : 'Put it on the desk'}
      </button>
    </form>
  )
}
