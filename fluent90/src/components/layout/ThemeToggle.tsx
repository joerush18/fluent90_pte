import { useState } from 'react'

const KEY = 'fluent90.theme'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  function toggle() {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem(KEY, next ? 'dark' : 'light')
    } catch {
      // storage unavailable (private mode, quota): the theme still applies for this visit
    }
    setDark(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark mode"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-[3px] border-ink bg-lemon text-ink transition hover:bg-pastel-blue focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-950"
    >
      {dark ? (
        <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current" aria-hidden>
          <path d="M10 14.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM10 1a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V2a1 1 0 0 1 1-1Zm0 15a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1ZM19 10a1 1 0 0 1-1 1h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1ZM4 10a1 1 0 0 1-1 1H2a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1Zm11.66-5.66a1 1 0 0 1 0 1.42l-.71.7a1 1 0 1 1-1.41-1.4l.7-.72a1 1 0 0 1 1.42 0ZM6.46 13.54a1 1 0 0 1 0 1.41l-.7.71a1 1 0 0 1-1.42-1.42l.71-.7a1 1 0 0 1 1.41 0Zm9.2 2.12a1 1 0 0 1-1.42 0l-.7-.71a1 1 0 1 1 1.41-1.41l.71.7a1 1 0 0 1 0 1.42ZM6.46 6.46a1 1 0 0 1-1.41 0l-.71-.7a1 1 0 0 1 1.42-1.42l.7.71a1 1 0 0 1 0 1.41Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current" aria-hidden>
          <path d="M17.3 12.9A7.5 7.5 0 0 1 7.1 2.7a.75.75 0 0 0-.98-.88 8.5 8.5 0 1 0 12.06 12.06.75.75 0 0 0-.88-.98Z" />
        </svg>
      )}
    </button>
  )
}
