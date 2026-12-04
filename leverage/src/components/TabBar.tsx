import { NavLink } from 'react-router-dom'
import { Home, GraduationCap, Calculator, UserRound } from 'lucide-react'

const tabs = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/learn', label: 'Learn', icon: GraduationCap, end: false },
  { to: '/tools', label: 'Tools', icon: Calculator, end: false },
  { to: '/me', label: 'Me', icon: UserRound, end: false },
] as const

export function TabBar() {
  return (
    <nav className="safe-bottom sticky bottom-0 z-20 border-t border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-2">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-emerald' : 'text-ink-soft/70'
              }`
            }
          >
            <Icon size={22} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
