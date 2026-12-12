import { useEffect, useRef, type KeyboardEvent } from 'react'

type Props = { onConfirm: () => void; onCancel: () => void }

/** Modal "go to the next question?" dialog: focus starts on Yes, Tab stays inside, Esc cancels. */
export default function ConfirmNext({ onConfirm, onCancel }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const yesRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    yesRef.current?.focus()
    return () => {
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onCancel()
      return
    }
    if (e.key !== 'Tab') return
    const buttons = Array.from(dialogRef.current?.querySelectorAll('button') ?? [])
    if (buttons.length === 0) return
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onMouseDown={onCancel}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-next-title"
        aria-describedby="confirm-next-body"
        onKeyDown={onKeyDown}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded border border-slate-300 bg-white p-6 text-slate-900 shadow-xl"
      >
        <h2 id="confirm-next-title" className="text-base font-semibold">
          Go to the next question?
        </h2>
        <p id="confirm-next-body" className="mt-2 text-sm text-slate-600">
          Your answer will be submitted and you will not be able to return to this question.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            No
          </button>
          <button
            ref={yesRef}
            type="button"
            onClick={onConfirm}
            className="rounded border border-sky-700 bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  )
}
