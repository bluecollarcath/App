import { Link, NavLink } from 'react-router-dom'
import { Plus, Coins, Crown, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Mark } from './Logo'
import { useAuth } from '../lib/auth'

function Tab({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `rounded-lg px-2 py-1.5 text-[13px] font-medium transition sm:px-2.5 sm:text-sm ${isActive ? 'bg-plate-2 text-bone' : 'text-dim hover:text-bone'}`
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
      <header className="safe-top sticky top-0 z-20 border-b border-edge/60 bg-ink/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-1.5 px-3 py-2.5 sm:gap-2 sm:px-4">
          <Link to={account ? '/desk' : '/'} className="mr-1 shrink-0">
            <Mark size={32} />
          </Link>
          <nav className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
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
              <Link
                to="/plans"
                title="Credits"
                className="chip shrink-0 !text-bone"
              >
                {account.owner ? <Crown size={12} className="text-amber" /> : <Coins size={12} className="text-mint" />}
                {account.owner ? 'Owner' : account.credits}
              </Link>
              <Link to="/new" aria-label="New belief" className="btn btn-primary shrink-0 !gap-1 !px-2.5 !py-1.5 text-sm">
                <Plus size={16} /> <span className="hidden sm:inline">New</span>
              </Link>
            </>
          )}
          <Link to="/account" aria-label="Account" className="shrink-0 rounded-lg p-1.5 text-dim hover:text-bone">
            <UserRound size={20} />
          </Link>
        </div>
      </header>
      <main className="safe-bottom mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-6">{children}</main>
    </>
  )
}
