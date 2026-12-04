import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'

export function Screen({
  title,
  subtitle,
  back,
  children,
}: {
  /** Text, or an element such as the Ridges wordmark on Home. */
  title: ReactNode
  subtitle?: string
  back?: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="safe-top sticky top-0 z-10 border-b border-line bg-paper/95 px-5 pb-3 pt-4 backdrop-blur">
        <div className="mx-auto max-w-lg">
          {back && (
            <Link to={back} className="mb-1 flex items-center gap-0.5 text-sm font-medium text-emerald">
              <ChevronLeft size={16} /> Back
            </Link>
          )}
          <h1 className="font-serif text-2xl font-semibold text-ink">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
        </div>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 px-5 py-5">{children}</main>
    </div>
  )
}
