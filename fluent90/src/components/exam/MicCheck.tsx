import { useEffect, useState } from 'react'
import { NO_TRANSCRIPTION_NOTICE, speechWillNotBeTranscribed } from '../../audio/speechSupport'
import { useRecorder, type RecorderError } from '../../audio/useRecorder'

const CHECK_SEC = 3
const PERMISSION_HELP_MS = 30_000

const MESSAGES: Record<RecorderError, { title: string; body: string }> = {
  denied: {
    title: 'Microphone access is blocked',
    body: 'Click the lock or camera icon in the address bar, set Microphone to Allow, then reload the page.',
  },
  'no-mic': { title: 'No microphone found', body: 'Connect a microphone or headset, then click Record again.' },
  busy: {
    title: 'Your microphone is busy',
    body: 'Another app or tab is using it. Close that app, then click Record again.',
  },
  unsupported: {
    title: "This browser can't record audio",
    body: 'Use a recent version of Chrome or Edge on a computer to take the speaking parts of the test.',
  },
}

type Props = {
  /** False for Reading and Listening sectionals, which can be taken without a microphone. */
  micRequired: boolean
  onStart: () => void
}

/** Record 3 seconds and play them back. Start stays blocked until that works (when a mic is required). */
export default function MicCheck({ micRequired, onStart }: Props) {
  const rec = useRecorder({ maxSec: CHECK_SEC, beep: false })
  const [asked, setAsked] = useState(false)
  const [slowPermission, setSlowPermission] = useState(false)
  const [url, setUrl] = useState<string>()
  const [noTranscription] = useState(speechWillNotBeTranscribed)

  // The browser's permission prompt can go unnoticed: explain after 30 s of waiting.
  useEffect(() => {
    if (!asked || rec.state !== 'idle') return setSlowPermission(false)
    const id = setTimeout(() => setSlowPermission(true), PERMISSION_HELP_MS)
    return () => clearTimeout(id)
  }, [asked, rec.state])

  const blob = rec.take?.blob
  useEffect(() => {
    if (!blob || typeof URL.createObjectURL !== 'function') return setUrl(undefined)
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])

  const recording = rec.state === 'recording'
  const ok = rec.take != null
  const error = rec.state === 'error' ? rec.error : undefined

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold">Microphone check</h1>
      <p className="text-slate-700">
        Put on your headset. Click <strong>Record</strong> and say a few words, for example your name. After{' '}
        {CHECK_SEC} seconds your recording plays back so you can check that you can be heard clearly.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={recording || rec.stopping}
          onClick={() => {
            setAsked(true)
            void rec.start()
          }}
          className="rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 disabled:opacity-50"
        >
          {ok ? 'Record again' : 'Record'}
        </button>
        <span className="text-sm text-slate-600" aria-live="polite">
          {recording ? 'Recording… speak now.' : rec.stopping ? 'Finishing…' : ok ? 'Playing back your recording.' : ''}
        </span>
      </div>

      {micRequired && noTranscription && (
        <p role="note" className="rounded border border-amber-400 bg-amber-50 p-3 text-sm text-amber-900">
          {NO_TRANSCRIPTION_NOTICE}
        </p>
      )}

      {url && <audio aria-label="Your microphone check" src={url} controls autoPlay className="w-full" />}

      {slowPermission && (
        <p className="rounded border border-slate-300 bg-slate-50 p-3 text-sm text-slate-700">
          Waiting for microphone permission. Look for the prompt near the address bar and choose Allow. If you closed
          it, click the lock icon in the address bar, allow the microphone, then reload the page.
        </p>
      )}

      {error && (
        <div role="alert" className="rounded border border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">{MESSAGES[error].title}</p>
          <p className="mt-1">{MESSAGES[error].body}</p>
          {micRequired && <p className="mt-1">This test has speaking questions, so it cannot start without a microphone.</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-6">
        {!micRequired && (
          <button
            type="button"
            onClick={onStart}
            className="rounded px-4 py-2 text-sm font-medium text-slate-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            I can't use a microphone — continue without speaking
          </button>
        )}
        <button
          type="button"
          disabled={!ok}
          onClick={onStart}
          className="rounded border border-sky-700 bg-sky-700 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Start test
        </button>
      </div>
    </div>
  )
}
