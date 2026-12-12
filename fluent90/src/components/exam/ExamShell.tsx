import { FlatButtons } from '../ui/Button'
import { useEffect, useState, type ReactNode } from 'react'
import ConfirmNext from './ConfirmNext'

/** mm:ss */
export function formatMmSs(total: number): string {
  const s = Math.max(0, Math.ceil(total))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/**
 * The exam is always light, like the test centre screen: the app's `dark` class is
 * taken off <html> while it is open (so no `dark:` style inside applies) and put back after.
 */
function useForceLight() {
  useEffect(() => {
    const html = document.documentElement
    const wasDark = html.classList.contains('dark')
    html.classList.remove('dark')
    return () => {
      if (wasDark) html.classList.add('dark')
    }
  }, [])
}

export type ExamNext = {
  onNext: () => void
  disabled?: boolean
  /** Ask "Are you sure?" first (questions: there is no way back). */
  confirm?: boolean
}

type Props = {
  /** Section name in the header. */
  title: string
  /** Seconds left on the section clock, when the current part has one. */
  remainingSec?: number | null
  position?: { n: number; total: number }
  next?: ExamNext
  /** Shown beside Next, e.g. "Completed". */
  status?: ReactNode
  children: ReactNode
}

/** The plain grey-and-white test frame: header with clock and position, content, Next bottom-right. */
export default function ExamShell({ title, remainingSec, position, next, status, children }: Props) {
  useForceLight()
  const [confirming, setConfirming] = useState(false)

  // The dialog belongs to one question: it closes when the question changes or Next is disabled.
  const positionKey = position ? `${position.n}/${position.total}` : ''
  useEffect(() => setConfirming(false), [positionKey, next?.disabled])

  function clickNext() {
    if (!next || next.disabled) return
    if (next.confirm) setConfirming(true)
    else next.onNext()
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 [color-scheme:light]">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-300 bg-slate-200 px-4 py-2.5 text-sm sm:px-6">
        <div className="flex items-baseline gap-3">
          <span className="font-semibold text-slate-700">Fluent90</span>
          <span className="text-slate-600">{title}</span>
        </div>
        <div className="flex items-center gap-5 tabular-nums text-slate-700">
          {remainingSec != null && (
            <span>
              <span className="text-slate-500">Time remaining </span>
              <span role="timer" aria-live="off" className="font-semibold">
                {formatMmSs(remainingSec)}
              </span>
            </span>
          )}
          {position && <span>{`Question ${position.n} of ${position.total}`}</span>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <FlatButtons>{children}</FlatButtons>
      </main>

      {(next || status) && (
        <footer className="sticky bottom-0 flex items-center justify-end gap-4 border-t border-slate-300 bg-slate-200 px-4 py-2.5 sm:px-6">
          {status && (
            <span role="status" className="text-sm font-medium text-slate-600">
              {status}
            </span>
          )}
          {next && (
            <button
              type="button"
              onClick={clickNext}
              disabled={next.disabled}
              className="min-w-28 rounded border border-slate-400 bg-white px-5 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          )}
        </footer>
      )}

      {confirming && next && (
        <ConfirmNext
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false)
            next.onNext()
          }}
        />
      )}
    </div>
  )
}
