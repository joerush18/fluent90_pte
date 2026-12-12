import { Link, Outlet, useLocation } from 'react-router-dom'

const ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'M3 17V9h3v8H3Zm5 0V3h3v14H8Zm5 0v-6h3v6h-3Z' },
  { to: '/mock', label: 'Mock test', icon: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm1 4v3.6l2.7 2.7-1.4 1.4L9 10.4V6h2Z' },
  {
    to: '/practice',
    label: 'Practice',
    icon: 'M4 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm1 4h10v2H5V7Zm0 4h6v2H5v-2Z',
  },
]

const isActive = (to: string, path: string) => path === to || path.startsWith(to + '/')

/** The Practice section: a side menu (a tab row on phones) for Dashboard, Mock test and Practice. */
export default function PracticeLayout() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[13rem_1fr] lg:gap-10">
      <nav aria-label="Practice sections" className="lg:pt-1">
        <ul className="clay-sm grid grid-cols-3 gap-1 p-1.5 lg:grid-cols-1 lg:gap-1.5 lg:p-2">
          {ITEMS.map((item) => {
            const active = isActive(item.to, pathname)
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-[3px] px-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:justify-start lg:px-3 ${
                    active
                      ? 'border-ink bg-pastel-blue text-ink shadow-[3px_3px_0_#2D3748] dark:shadow-[3px_3px_0_#0B0F19]'
                      : 'border-transparent text-slate-600 hover:bg-band hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <svg viewBox="0 0 20 20" className="hidden h-4 w-4 shrink-0 fill-current opacity-80 sm:block" aria-hidden>
                    <path d={item.icon} />
                  </svg>
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
