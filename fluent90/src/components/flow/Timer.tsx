export interface TimerProps {
  /** Seconds remaining; null renders nothing (no item timer). */
  seconds: number | null
  label?: string
}

export function formatClock(total: number): string {
  const s = Math.max(0, Math.floor(total))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function Timer({ seconds, label }: TimerProps) {
  if (seconds == null) return null
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200" role="timer" aria-live="off">
      {label && <span className="text-slate-500 dark:text-slate-400">{label}</span>}
      <span className="tabular-nums">{formatClock(seconds)}</span>
    </div>
  )
}
