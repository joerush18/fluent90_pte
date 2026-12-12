import { useEffect, useRef, type ReactNode } from 'react'
import Button from '../components/ui/Button'

/** Card that frames a passage or the main stimulus of a question. */
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/60 ${className}`}
    >
      {children}
    </div>
  )
}

/** One-line instruction above the task, in the PTE style. */
export function Instruction({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">{children}</p>
}

/** Calls the latest `submit` the first time `signal` changes from its value on mount, and never again. */
export function useSubmitSignal(signal: number | undefined, submit: () => void) {
  const submitRef = useRef(submit)
  submitRef.current = submit
  const initial = useRef(signal)
  const fired = useRef(false)
  useEffect(() => {
    if (fired.current || signal === undefined || signal === initial.current) return
    fired.current = true
    submitRef.current()
  }, [signal])
}

type SubmitBarProps = {
  disabled: boolean
  onSubmit: () => void
  hint?: ReactNode
  /** Mock exam: no Submit button (the exam's Next submits); the hint stays. */
  strict?: boolean
  submitSignal?: number
}

/**
 * Footer with the Submit button; hidden once the view is locked. It also carries the
 * mock exam's submit signal, so the exam's Next submits the same response the button would.
 */
export function SubmitBar({ disabled, onSubmit, hint, strict = false, submitSignal }: SubmitBarProps) {
  useSubmitSignal(submitSignal, onSubmit)
  if (disabled) return null
  return (
    <div className="flex flex-wrap items-center justify-end gap-4">
      {hint && <span className="text-sm text-slate-500 dark:text-slate-400">{hint}</span>}
      {!strict && (
        <Button variant="primary" onClick={onSubmit} className="min-w-32">
          Submit
        </Button>
      )}
    </div>
  )
}

export const passageText = 'text-[17px] leading-8 text-slate-700 dark:text-slate-300'
