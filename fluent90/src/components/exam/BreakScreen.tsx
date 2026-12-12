import { useEffect, useRef, useState } from 'react'
import { formatMmSs } from './ExamShell'

const BREAK_SEC = 10 * 60

/** Optional 10-minute break after Reading; it ends by itself or with "Skip break". */
export default function BreakScreen({ onDone }: { onDone: () => void }) {
  const [ends] = useState(() => Date.now() + BREAK_SEC * 1000)
  const [left, setLeft] = useState(BREAK_SEC)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const id = setInterval(() => {
      const s = (ends - Date.now()) / 1000
      setLeft(Math.max(0, s))
      if (s <= 0) {
        clearInterval(id)
        onDoneRef.current()
      }
    }, 500)
    return () => clearInterval(id)
  }, [ends])

  return (
    <div className="mx-auto max-w-xl space-y-6 text-center">
      <h1 className="text-xl font-semibold">Optional break</h1>
      <p className="text-slate-700">You may take a break of up to 10 minutes. Listening starts when the break ends.</p>
      <p className="text-4xl font-semibold tabular-nums" role="timer" aria-live="off">
        {formatMmSs(left)}
      </p>
      <button
        type="button"
        onClick={onDone}
        className="rounded border border-sky-700 bg-sky-700 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
      >
        Skip break
      </button>
    </div>
  )
}
