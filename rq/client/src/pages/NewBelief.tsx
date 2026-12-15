import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { api, ApiError, type Account, type BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ErrorNote, PageHead } from '../components/ui'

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
    <form onSubmit={submit} className="space-y-6">
      <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-bold text-mute hover:text-plum">
        <ArrowLeft size={16} /> Back
      </button>
      <PageHead kicker="a new belief" title="What do you believe?">
        One sentence. Write what you actually think, not what sounds safe.
      </PageHead>
      <div className="border-b-2 border-plum">
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          rows={3}
          placeholder="Working from home makes people less productive."
          className="serif w-full resize-none bg-transparent py-2 text-[1.75rem] leading-snug text-plum outline-none placeholder:text-mute/60"
        />
      </div>
      <div className="flex items-center justify-between text-sm text-mute">
        <span>{account?.owner ? 'Owner: no credits used' : `Costs ${cost} credit · you have ${account?.credits ?? 0}`}</span>
        <span className={text.length > MAX - 20 ? 'font-bold text-tang' : ''}>{text.length}/{MAX}</span>
      </div>
      {!text && (
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {PROMPTS.map((p) => (
            <button key={p} type="button" onClick={() => setText(p.replace('…', ' '))} className="serif italic text-mute underline decoration-line underline-offset-4 hover:text-tang">
              {p}
            </button>
          ))}
        </div>
      )}
      <ErrorNote error={error} />
      <button className="btn btn-ink w-full !py-4 text-base" disabled={busy || text.trim().length < 4}>
        {busy ? 'Putting it on your desk…' : 'Put it on my desk'}
      </button>
    </form>
  )
}
