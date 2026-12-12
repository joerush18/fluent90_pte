import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import Button from '../ui/Button'

/** localStorage key: set to "done" once the tour is finished or skipped. */
export const TOUR_KEY = 'fluent90.tour'
const TOUR_EVENT = 'fluent90:tour'

/** Opens the tour again from step 1 (e.g. "Take the tour" on Home). */
export function startTour() {
  window.dispatchEvent(new Event(TOUR_EVENT))
}

export const TOUR_STEPS: { title: string; body: string }[] = [
  {
    title: 'Welcome to Fluent90',
    body: 'Practise every PTE Academic question type in your browser. No account: your answers and scores are saved on this device only.',
  },
  {
    title: 'Practice',
    body: 'Pick any of the 22 question types and get a score straight away, with the answer key or a model answer to compare against.',
  },
  {
    title: 'Mock test',
    body: 'Sit a full test or a single part under real-exam rules: timed, no going back, and a score report at the end.',
  },
  {
    title: 'Dashboard and AI feedback',
    body: 'The Dashboard tracks your estimated scores, streak and weakest types. For detailed speaking and writing feedback, add a free AI provider (Gemini, Groq or Ollama on your own computer) in Settings.',
  },
]

function seen(): boolean {
  try {
    return localStorage.getItem(TOUR_KEY) != null
  } catch {
    return true // no storage: do not show it on every visit
  }
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

/** First-visit tour: a 4-step modal dialog. Esc or "Skip tour" closes it for good. */
export default function Tour({ autoStart = true }: { autoStart?: boolean }) {
  const [open, setOpen] = useState(() => autoStart && !seen())
  const [step, setStep] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const bodyId = useId()

  useEffect(() => {
    const show = () => {
      setStep(0)
      setOpen(true)
    }
    window.addEventListener(TOUR_EVENT, show)
    return () => window.removeEventListener(TOUR_EVENT, show)
  }, [])

  // Remember where focus was, move it into the dialog, and give it back on close.
  useEffect(() => {
    if (!open) return
    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    return () => returnTo.current?.focus?.()
  }, [open])

  useEffect(() => {
    if (open) primary.current?.focus()
  }, [open, step])

  const close = useCallback(() => {
    try {
      localStorage.setItem(TOUR_KEY, 'done')
    } catch {
      /* storage unavailable: it closes for this visit */
    }
    setOpen(false)
  }, [])

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.key !== 'Tab' || !panel.current) return
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  if (!open) return null
  const { title, body } = TOUR_STEPS[step]
  const isLast = step === TOUR_STEPS.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:items-center dark:bg-black/60">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        onKeyDown={onKeyDown}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {`Step ${step + 1} of ${TOUR_STEPS.length}`}
          </p>
          <div className="flex gap-1.5" aria-hidden>
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${i === step ? 'w-5 bg-indigo-600 dark:bg-indigo-400' : 'w-1.5 bg-slate-200 dark:bg-slate-700'}`}
              />
            ))}
          </div>
        </div>
        <h2 id={titleId} className="mt-4 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
        <p id={bodyId} className="mt-2 text-[15px] leading-6 text-slate-600 dark:text-slate-300">
          {body}
        </p>
        <div className="mt-7 flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={close}>
            Skip tour
          </Button>
          <div className="flex gap-2">
            {step > 0 && (
              <Button size="sm" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            <Button ref={primary} variant="primary" size="sm" onClick={() => (isLast ? close() : setStep((s) => s + 1))}>
              {isLast ? 'Get started' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
