import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Search } from 'lucide-react'
import { api, getToken, type BeliefSummary } from '../lib/api'
import { SITE } from '../lib/site'
import { useAuth } from '../lib/auth'
import { BeliefRow, ErrorNote, PageHead } from '../components/ui'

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

  const [copied, setCopied] = useState(false)

  async function exportShelf() {
    if (SITE) {
      // The website can't start downloads, so the export is copied instead.
      try {
        const data = await api('/export')
        await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not copy the export.')
      }
      return
    }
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHead kicker="the repository" title="Everything you’ve put down." />
        {account?.entitlements.canExport && (
          <button onClick={exportShelf} className="btn btn-line !py-2 text-sm"><Download size={16} /> {SITE ? (copied ? 'Copied' : 'Copy export') : 'Export'}</button>
        )}
      </div>

      <label className="relative block">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search beliefs and subjects" className="field !pl-10" />
      </label>
      <ErrorNote error={error} />

      <section>
        <h2 className="serif text-2xl font-semibold">Filed <span className="text-tang">{filed.length}</span></h2>
        <div className="mt-2 border-t border-line">
          {filed.length === 0 && (
            <p className="py-5 text-mute">
              {account?.entitlements.canFile
                ? 'Nothing filed yet. Open an examined belief and choose File in the repository.'
                : <>Filed beliefs are kept here, apart from your working desk. Filing is part of <Link to="/plans" className="font-bold text-tang underline">Chambers</Link>.</>}
            </p>
          )}
          {filed.map((b) => <BeliefRow key={b.id} b={b} />)}
        </div>
      </section>

      <section>
        <h2 className="serif text-2xl font-semibold">On the desk <span className="text-tang">{rest.length}</span></h2>
        <div className="mt-2 border-t border-line">
          {rest.map((b) => <BeliefRow key={b.id} b={b} />)}
          {beliefs && rest.length === 0 && <p className="py-5 text-mute">{q ? 'No matches.' : 'Nothing on the desk.'}</p>}
        </div>
      </section>
    </div>
  )
}
