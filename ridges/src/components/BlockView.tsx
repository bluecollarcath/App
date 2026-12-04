import { Link } from 'react-router-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import type { Block } from '../data/types'
import { toolById } from '../data/tools'
import { Notice } from './ui'

export function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'p':
      return <p className="leading-relaxed text-ink">{block.text}</p>
    case 'h':
      return <h3 className="pt-2 font-serif text-lg font-semibold text-emerald-dark">{block.text}</h3>
    case 'list':
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-2 leading-relaxed">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="space-y-2">
          {block.items.map((item, i) => (
            <li key={item} className="flex gap-3 leading-relaxed">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald text-xs font-semibold text-white">
                {i + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )
    case 'compare':
      return (
        <div className="grid gap-2">
          <div className="rounded-xl border border-line bg-paper-dim/60 p-3">
            <div className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <X size={14} /> The typical way
            </div>
            <p className="text-sm leading-relaxed">{block.typical}</p>
          </div>
          <div className="rounded-xl border border-emerald/30 bg-emerald-light/50 p-3">
            <div className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-emerald-dark">
              <Check size={14} /> The wealthy way
            </div>
            <p className="text-sm leading-relaxed">{block.wealthy}</p>
          </div>
        </div>
      )
    case 'callout':
      return (
        <Notice tone={block.tone} title={block.title}>
          {block.text}
        </Notice>
      )
    case 'math':
      return (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="bg-emerald-dark px-3 py-2 text-sm font-semibold text-gold-light">{block.title}</div>
          <dl className="divide-y divide-line">
            {block.rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-3 py-2 text-sm">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="text-right font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {block.note && <p className="border-t border-line px-3 py-2 text-xs text-ink-soft">{block.note}</p>}
        </div>
      )
    case 'tool': {
      const tool = toolById(block.toolId)
      if (!tool) return null
      const Icon = tool.icon
      return (
        <Link
          to={`/tools/${tool.id}`}
          className="flex items-center gap-3 rounded-xl border border-gold/40 bg-gold-pale p-3 active:opacity-80"
        >
          <Icon size={22} className="shrink-0 text-gold" />
          <span className="flex-1 text-sm">{block.text}</span>
          <ArrowRight size={18} className="shrink-0 text-gold" />
        </Link>
      )
    }
  }
}
