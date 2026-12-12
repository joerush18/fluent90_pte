import { useEffect, useRef, useState } from 'react'
import { useRecorder } from '../../audio/useRecorder'
import { formatMmSs } from './ExamShell'

const PREP_SEC = 25
const RECORD_SEC = 30

/** Seconds left until `deadline` (Date.now() based), refreshed a few times a second. */
function useSecondsLeft(deadline: number | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (deadline == null) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [deadline])
  return deadline == null ? null : Math.max(0, (deadline - now) / 1000)
}

/**
 * Unscored personal introduction: 25 s to prepare, then 30 s of recording. The
 * recording is not kept. Shows "Completed" when done; the exam's Next moves on.
 */
export default function PersonalIntro({ onCompleted }: { onCompleted: () => void }) {
  const rec = useRecorder({ maxSec: RECORD_SEC, stopOnSilenceSec: 3 })
  const [prepEnds] = useState(() => Date.now() + PREP_SEC * 1000)
  const prepLeft = useSecondsLeft(prepEnds)
  const started = useRef(false)
  const startRef = useRef(rec.start)
  startRef.current = rec.start

  useEffect(() => {
    if (prepLeft === 0 && !started.current) {
      started.current = true
      void startRef.current()
    }
  }, [prepLeft])

  const done = rec.state === 'stopped' || rec.state === 'error'
  const onCompletedRef = useRef(onCompleted)
  onCompletedRef.current = onCompleted
  useEffect(() => {
    if (done) onCompletedRef.current()
  }, [done])

  const [recordEnds, setRecordEnds] = useState<number | null>(null)
  useEffect(() => {
    if (rec.state === 'recording') setRecordEnds(Date.now() + RECORD_SEC * 1000)
  }, [rec.state])
  const recordLeft = useSecondsLeft(rec.state === 'recording' ? recordEnds : null)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold">Personal introduction</h1>
      <p className="text-slate-700">
        Read the prompt below. In {PREP_SEC} seconds you will hear a short tone; then introduce yourself for up to{' '}
        {RECORD_SEC} seconds. This part is not scored and the recording is not kept.
      </p>
      <ul className="list-disc space-y-1 pl-6 text-slate-700">
        <li>Your name and where you are from</li>
        <li>Why you are taking the test</li>
        <li>Your interests and plans</li>
      </ul>
      <div className="rounded border border-slate-300 bg-slate-50 p-4 text-sm text-slate-700" aria-live="polite">
        {done ? (
          rec.state === 'error' ? (
            'The microphone could not be opened. Click Next to continue.'
          ) : (
            'Completed'
          )
        ) : rec.state === 'recording' ? (
          <>
            Recording… <span className="tabular-nums">{formatMmSs(recordLeft ?? RECORD_SEC)}</span> left
          </>
        ) : started.current ? (
          'Starting the recording…'
        ) : (
          <>
            Recording starts in <span className="tabular-nums">{formatMmSs(prepLeft ?? PREP_SEC)}</span>
          </>
        )}
      </div>
    </div>
  )
}
