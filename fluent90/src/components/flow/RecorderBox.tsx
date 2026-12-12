import type { RecorderState } from '../../audio/useRecorder'

export interface RecorderBoxProps {
  state: RecorderState
  /** Mic level 0..1 */
  level: number
  elapsedSec: number
  maxSec: number
  liveTranscript?: string
}

/** Recording status, level light and progress bar. The start beep is played by useRecorder, before the mic opens. */
export default function RecorderBox({ state, level, elapsedSec, maxSec, liveTranscript }: RecorderBoxProps) {
  const label = state === 'recording' ? 'Recording…' : state === 'stopped' ? 'Completed' : 'Ready'
  const pct = Math.min(100, Math.max(0, (elapsedSec / Math.max(1, maxSec)) * 100))
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-center justify-between text-sm font-medium">
        <span className={state === 'recording' ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'}>{label}</span>
        <span
          className="h-3 w-3 rounded-full bg-red-500"
          style={{ opacity: state === 'recording' ? 0.3 + 0.7 * Math.min(1, level * 4) : 0.15 }}
          aria-hidden="true"
        />
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label="Recording time" aria-valuemin={0} aria-valuemax={maxSec} aria-valuenow={Math.min(elapsedSec, maxSec)}>
        <div className="h-full bg-blue-600" style={{ width: `${pct}%` }} />
      </div>
      {liveTranscript ? <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{liveTranscript}</p> : null}
    </div>
  )
}
