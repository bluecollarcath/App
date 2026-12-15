import { Link, NavLink } from 'react-router-dom'
import { Plus, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Mark } from './Logo'
import { useAuth } from '../lib/auth'

function Tab({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `border-b-2 px-1.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition-colors sm:px-2 ${
          isActive ? 'border-red text-bone' : 'border-transparent text-dim hover:text-bone'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { account } = useAuth()
  return (
    <>
      <header className="safe-top sticky top-0 z-20 border-b border-rule bg-ink">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4">
          <Link to={account ? '/desk' : '/'} className="shrink-0">
            <Mark size={32} />
          </Link>
          <nav className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto sm:gap-1">
            {account ? (
              <>
                <Tab to="/desk">Desk</Tab>
                <Tab to="/repository">Repository</Tab>
                <Tab to="/plans">Plans</Tab>
              </>
            ) : (
              <>
                <Tab to="/">Home</Tab>
                <Tab to="/plans">Plans</Tab>
              </>
            )}
          </nav>
          {account && (
            <>
              <Link to="/plans" title="Credits" className="shrink-0 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-dim hover:text-bone">
                {account.owner ? <span className="text-red">Owner</span> : <><span className="text-bone">{account.credits}</span> cr</>}
              </Link>
              <Link to="/new" aria-label="New belief" className="btn btn-red shrink-0 !gap-1 !px-2.5 !py-1.5">
                <Plus size={15} strokeWidth={2.5} /> <span className="hidden sm:inline">New</span>
              </Link>
            </>
          )}
          <Link to="/account" aria-label="Account" className="shrink-0 p-1 text-dim hover:text-bone">
            <UserRound size={19} />
          </Link>
        </div>
      </header>
      <main className="safe-bottom mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-7">{children}</main>
      <footer className="mx-auto w-full max-w-3xl border-t border-rule px-4 py-5">
        <p className="label">RQ · Examine what you believe</p>
      </footer>
    </>
  )
}
