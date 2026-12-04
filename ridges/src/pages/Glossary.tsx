import { useState } from 'react'
import { Search } from 'lucide-react'
import { Screen } from '../components/Screen'
import { glossary } from '../data/glossary'

export default function Glossary() {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const items = [...glossary].sort((a, b) => a.term.localeCompare(b.term)).filter((g) => !needle || g.term.toLowerCase().includes(needle) || g.def.toLowerCase().includes(needle))
  return (
    <Screen title="Glossary" subtitle="The words the wealthy use, in plain English." back="/learn">
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-line bg-white px-3">
        <Search size={16} className="text-ink-soft" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search terms"
          className="w-full bg-transparent py-2.5 outline-none"
        />
      </div>
      <dl className="space-y-3">
        {items.map((g) => (
          <div key={g.term} className="rounded-xl border border-line bg-white p-3">
            <dt className="font-semibold text-emerald-dark">{g.term}</dt>
            <dd className="mt-0.5 text-sm leading-relaxed">{g.def}</dd>
          </div>
        ))}
        {items.length === 0 && <p className="text-center text-sm text-ink-soft">No matches.</p>}
      </dl>
    </Screen>
  )
}
