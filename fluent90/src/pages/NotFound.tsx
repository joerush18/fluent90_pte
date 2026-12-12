import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-5 py-16 text-center">
      <p className="text-sm font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Page not found</h1>
      <p className="text-slate-500 dark:text-slate-400">That page does not exist. It may have moved, or the link has a typo.</p>
      <Link
        to="/"
        className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
      >
        Back to home
      </Link>
    </div>
  )
}
