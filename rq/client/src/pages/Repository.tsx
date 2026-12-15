import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Search } from 'lucide-react'
import { api, getToken, type BeliefSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { BeliefPlate, ErrorNote } from '../components/ui'

export default function Repository() {
  const { account } = useAuth()
  const [q, setQ] = useState('')
  const [beliefs, setBeliefs] = useState<BeliefSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const t = setTimeout(() => {
      api<{ beliefs: BeliefSummary[] }>(`/beliefs?q=${encodeURIComponent(q)}`)
        .then((r) => setBeliefs(r.beliefs))
        .catch((e) => setError(e.message))
    }, 200)
    return () => clearTimeout(t)
  }, [q])

  async function exportShelf() {
    const res = await fetch('/api/export', { headers: { Authorization: `Bearer ${getToken()}` } })
    if (!res.ok) return setError((await res.json()).error)
    const url = URL.createObjectURL(await res.blob())
    const a = Object.assign(document.createElement('a'), { href: url, download: 'rq-shelf.json' })
    a.click()
    URL.revokeObjectURL(url)
  }

  const filed = beliefs?.filter((b) => b.status === 'filed') ?? []
  const rest = beliefs?.filter((b) => b.status !== 'filed') ?? []

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Repository</h1>
          <p className="mt-1 text-dim">Every belief you have put down, filed or still on the desk.</p>
        </div>
        {account?.entitlements.canExport && (
          <button onClick={exportShelf} className="btn btn-ghost shrink-0 !py-2 text-sm"><Download size={16} /> Export</button>
        )}
      </div>

      <label className="relative block">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search beliefs and subjects" className="field !pl-10" />
      </label>
      <ErrorNote error={error} />

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-amber">Filed · {filed.length}</h2>
        {filed.length === 0 && (
          <p className="plate p-5 text-sm text-dim">
            {account?.entitlements.canFile
              ? 'Nothing filed yet. Open an examined belief and tap File into repository.'
              : <>Filed beliefs are kept here, apart from your working desk. Filing is part of <Link to="/plans" className="text-mint">Chambers</Link>.</>}
          </p>
        )}
        {filed.map((b) => <BeliefPlate key={b.id} b={b} />)}
      </section>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-dim">On the desk · {rest.length}</h2>
        {rest.map((b) => <BeliefPlate key={b.id} b={b} />)}
        {beliefs && rest.length === 0 && <p className="text-sm text-dim">{q ? 'No matches.' : 'Nothing on the desk.'}</p>}
      </section>
    </div>
  )
}
