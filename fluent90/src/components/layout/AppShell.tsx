import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import Tour from '../onboarding/Tour'
import BackToTop from './BackToTop'
import ThemeToggle from './ThemeToggle'

const ICONS = {
  home: 'M10.7 2.3a1 1 0 0 0-1.4 0l-7 7A1 1 0 0 0 3 11h1v6a1 1 0 0 0 1 1h3.5v-5h3v5H15a1 1 0 0 0 1-1v-6h1a1 1 0 0 0 .7-1.7l-7-7Z',
  practice: 'M4 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm1 4h10v2H5V7Zm0 4h6v2H5v-2Z',
  study: 'M2 4.5C4.5 3.5 7 3.6 9 5v11c-2-1.4-4.5-1.5-7-.5v-11Zm16 0v11c-2.5-1-5-.9-7 .5V5c2-1.4 4.5-1.5 7-.5Z',
  settings:
    'M11.5 2h-3l-.4 2.1a6 6 0 0 0-1.5.9l-2-.7-1.5 2.6 1.6 1.4a6 6 0 0 0 0 1.8l-1.6 1.4 1.5 2.6 2-.7c.5.4 1 .7 1.5.9l.4 2.1h3l.4-2.1c.6-.2 1-.5 1.5-.9l2 .7 1.5-2.6-1.6-1.4a6 6 0 0 0 0-1.8l1.6-1.4-1.5-2.6-2 .7a6 6 0 0 0-1.5-.9L11.5 2ZM10 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
} as const

// `match`: path prefixes that also light the tab (the Practice hub owns Dashboard and Mock test).
const links: { to: string; label: string; icon: keyof typeof ICONS; match: string[] }[] = [
  { to: '/', label: 'Home', icon: 'home', match: [] },
  { to: '/dashboard', label: 'Practice', icon: 'practice', match: ['/practice', '/dashboard', '/mock'] },
  { to: '/study', label: 'Study', icon: 'study', match: ['/study'] },
  { to: '/settings', label: 'Settings', icon: 'settings', match: ['/settings'] },
]

const isActive = (l: (typeof links)[number], path: string) =>
  path === l.to || l.match.some((m) => path === m || path.startsWith(m + '/'))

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
  const { pathname, hash } = useLocation()

  // A new page starts at the top. Hash links (/practice#section-reading) scroll themselves.
  useEffect(() => {
    if (!hash) window.scrollTo?.(0, 0)
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  const navRef = useRef<HTMLElement>(null)
  // On phones the links are a swipeable row: keep the current page's link in view.
  useEffect(() => {
    navRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main"
        className={`sr-only z-50 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 ${focusRing}`}
      >
        Skip to content
      </a>
      {/* Top bar: an outlined card at the top of the page; it scrolls away with the content. */}
      <header className="px-3 pt-3 sm:px-6 sm:pt-4 lg:px-10">
        <div className="clay-sm mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2 sm:px-4 md:flex-nowrap">
          <Link to="/" className={`flex shrink-0 items-center gap-2.5 rounded-lg py-1 ${focusRing}`}>
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">Fluent90</span>
          </Link>
          <div className="ml-auto md:order-last md:ml-0">
            <ThemeToggle />
          </div>
          <nav ref={navRef} aria-label="Main" className="-mx-1 w-full overflow-x-auto md:mx-auto md:w-auto">
            <ul className="flex gap-1 px-1 py-1">
              {links.map((l) => (
                <li key={l.to} className="shrink-0">
                  <Link
                    to={l.to}
                    aria-current={isActive(l, pathname) ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl border-[3px] px-3 text-sm font-bold transition ${focusRing} ${
                      isActive(l, pathname)
                        ? 'border-ink bg-pastel-blue text-ink shadow-[3px_3px_0_#2D3748] dark:shadow-[3px_3px_0_#0B0F19]'
                        : 'border-transparent text-slate-600 hover:bg-band hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 fill-current opacity-80" aria-hidden>
                      <path d={ICONS[l.icon]} />
                    </svg>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 px-4 pb-24 pt-8 focus:outline-none sm:px-6 lg:px-10 lg:pt-10">
        <Outlet />
      </main>
      <footer className="px-4 pb-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Not affiliated with Pearson. All practice content is original.
      </footer>
      <BackToTop />
      <Tour autoStart={TOUR_AUTO_START} />
    </div>
  )
}
