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
        `whitespace-nowrap border-b-2 py-1 text-[0.9rem] font-bold transition-colors ${
          isActive ? 'border-tang text-plum' : 'border-transparent text-mute hover:text-plum'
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
      <header className="safe-top sticky top-0 z-20 border-b border-line bg-sand/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-8">
          <Link to={account ? '/desk' : '/'} className="shrink-0" aria-label="RQ home">
            <Mark height={30} />
          </Link>
          <nav className="flex min-w-0 flex-1 items-center gap-3.5 overflow-x-auto sm:gap-5">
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
              <Link to="/plans" className="hidden shrink-0 text-sm font-bold text-mute hover:text-plum min-[400px]:block">
                {account.owner ? <span className="text-tang">Owner</span> : `${account.credits} cr`}
              </Link>
              <Link to="/new" aria-label="New belief" className="btn btn-ink shrink-0 !px-2.5 !py-2">
                <Plus size={17} strokeWidth={2.5} /> <span className="hidden sm:inline">New</span>
              </Link>
            </>
          )}
          <Link to="/account" aria-label="Account" className="shrink-0 text-mute hover:text-plum">
            <UserRound size={21} />
          </Link>
        </div>
      </header>
      <main className="safe-bottom mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-8 sm:px-8">{children}</main>
      <footer className="mx-auto flex w-full max-w-3xl items-center justify-between border-t border-line px-4 py-6 sm:px-8">
        <Mark height={18} />
        <p className="serif text-sm italic text-mute">One sentence at a time.</p>
      </footer>
    </>
  )
}
