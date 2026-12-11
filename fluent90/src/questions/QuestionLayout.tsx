import type { ReactNode } from 'react'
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

/** Footer with the Submit button; hidden once the view is locked. */
export function SubmitBar({ disabled, onSubmit, hint }: { disabled: boolean; onSubmit: () => void; hint?: ReactNode }) {
  if (disabled) return null
  return (
    <div className="flex flex-wrap items-center justify-end gap-4">
      {hint && <span className="text-sm text-slate-500 dark:text-slate-400">{hint}</span>}
      <Button variant="primary" onClick={onSubmit} className="min-w-32">
        Submit
      </Button>
    </div>
  )
}

export const passageText = 'text-[17px] leading-8 text-slate-700 dark:text-slate-300'
