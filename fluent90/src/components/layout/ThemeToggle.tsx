import { useState } from 'react'

const KEY = 'fluent90.theme'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  function toggle() {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem(KEY, next ? 'dark' : 'light')
    setDark(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded border border-slate-300 px-3 py-1 text-sm dark:border-slate-600"
    >
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
