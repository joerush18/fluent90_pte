import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-5 py-16 text-center">
      <p className="text-sm font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Page not found</h1>
      <p className="text-slate-500 dark:text-slate-400">That page does not exist. It may have moved, or the link has a typo.</p>
      <Link
        to="/"
        className="clay-btn clay-btn-primary text-sm"
      >
        Back to home
      </Link>
    </div>
  )
}
