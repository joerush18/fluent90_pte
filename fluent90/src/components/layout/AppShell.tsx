import { Link, NavLink, Outlet } from 'react-router-dom'
import Tour from '../onboarding/Tour'
import ThemeToggle from './ThemeToggle'

const ICONS = {
  home: 'M10.7 2.3a1 1 0 0 0-1.4 0l-7 7A1 1 0 0 0 3 11h1v6a1 1 0 0 0 1 1h3.5v-5h3v5H15a1 1 0 0 0 1-1v-6h1a1 1 0 0 0 .7-1.7l-7-7Z',
  practice: 'M4 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm1 4h10v2H5V7Zm0 4h6v2H5v-2Z',
  mock: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm1 4v3.6l2.7 2.7-1.4 1.4L9 10.4V6h2Z',
  dashboard: 'M3 17V9h3v8H3Zm5 0V3h3v14H8Zm5 0v-6h3v6h-3Z',
  settings:
    'M11.5 2h-3l-.4 2.1a6 6 0 0 0-1.5.9l-2-.7-1.5 2.6 1.6 1.4a6 6 0 0 0 0 1.8l-1.6 1.4 1.5 2.6 2-.7c.5.4 1 .7 1.5.9l.4 2.1h3l.4-2.1c.6-.2 1-.5 1.5-.9l2 .7 1.5-2.6-1.6-1.4a6 6 0 0 0 0-1.8l1.6-1.4-1.5-2.6-2 .7a6 6 0 0 0-1.5-.9L11.5 2ZM10 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
} as const

const links: { to: string; label: string; icon: keyof typeof ICONS; end?: boolean; }[] = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/practice', label: 'Practice', icon: 'practice' },
  { to: '/mock', label: 'Mock test', icon: 'mock' },
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
]

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950'

export function BrandMark({ className = 'h-8 w-8 text-[11px]' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border-[3px] border-ink bg-pastel-blue font-display font-bold tracking-tight text-ink shadow-[3px_3px_0_#2D3748] dark:border-slate-400 dark:shadow-[3px_3px_0_#0B0F19] ${className}`}
    >
      90
    </span>
  )
}

/** The tour is off under Vitest so page tests never see it; Tour's own tests render it directly. */
const TOUR_AUTO_START = import.meta.env.MODE !== 'test'

export default function AppShell() {
  return (
    <div className="min-h-screen bg-white text-slate-900 md:flex dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main"
        className={`sr-only z-50 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 ${focusRing}`}
      >
        Skip to content
      </a>
      <aside className="border-b-[3px] border-ink bg-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r-[3px] dark:border-slate-500 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 md:px-5 md:pt-6">
          <Link to="/" className={`flex items-center gap-2.5 rounded-lg ${focusRing}`}>
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">Fluent90</span>
          </Link>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>
        <nav aria-label="Main" className="overflow-x-auto px-2 py-3 md:mt-6 md:flex-1 md:px-3 md:py-0">
          <ul className="flex gap-1 md:flex-col">
            {links.map((l) => (
              <li key={l.to} className="shrink-0">
                <NavLink
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${focusRing} ${
                      isActive
                        ? 'clay-sm !bg-pastel-blue font-bold !text-ink'
                        : 'border-[3px] border-transparent text-slate-600 hover:bg-band hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
                    }`
                  }
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 fill-current opacity-80" aria-hidden>
                    <path d={ICONS[l.icon]} />
                  </svg>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="hidden px-5 pb-6 text-xs leading-5 text-slate-500 md:block dark:text-slate-400">
          Not affiliated with Pearson. All practice content is original.
        </p>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden h-14 items-center justify-end border-b-2 border-slate-200 px-6 md:flex dark:border-slate-800">
          <ThemeToggle />
        </header>
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-8 focus:outline-none sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
        <footer className="px-4 pb-6 text-center text-xs text-slate-500 md:hidden dark:text-slate-400">
          Not affiliated with Pearson. All practice content is original.
        </footer>
      </div>
      <Tour autoStart={TOUR_AUTO_START} />
    </div>
  )
}
