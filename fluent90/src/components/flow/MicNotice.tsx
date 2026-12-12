import type { RecorderError } from '../../audio/useRecorder'

export interface MicNoticeProps {
  error: RecorderError
  /** Left out when there is no other question to skip to. */
  onSkip?: () => void
  /** Offered when the mic is busy: try to open it again. */
  onRetry?: () => void
}

export default function MicNotice({ error, onSkip, onRetry }: MicNoticeProps) {
  return (
    <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      {error === 'denied' && (
        <>
          <p className="font-semibold">Microphone access is blocked</p>
          <p className="mt-1">
            Click the lock or camera icon in the address bar, set Microphone to Allow, then reload the page.
          </p>
        </>
      )}
      {error === 'no-mic' && (
        <>
          <p className="font-semibold">No microphone found</p>
          <p className="mt-1">Connect a microphone and reload the page, or skip this question.</p>
        </>
      )}
      {error === 'busy' && (
        <>
          <p className="font-semibold">Your microphone is busy</p>
          <p className="mt-1">Another app or tab is using it. Close that app, then try again, or skip this question.</p>
        </>
      )}
      {error === 'unsupported' && (
        <p className="font-semibold">This browser can't record audio — use Chrome or Edge</p>
      )}
      {error === 'busy' && onRetry && (
        <button type="button" onClick={onRetry} className="mr-2 mt-3 rounded-md border border-amber-600 px-3 py-1.5 font-medium text-amber-800 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-amber-200 dark:hover:bg-amber-500/20">
          Try again
        </button>
      )}
      {onSkip && (
        <button type="button" onClick={onSkip} className="mt-3 rounded-md bg-amber-600 px-3 py-1.5 font-medium text-white hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950">
          Skip question
        </button>
      )}
    </div>
  )
}
