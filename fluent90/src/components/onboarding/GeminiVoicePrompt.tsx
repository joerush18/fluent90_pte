import { useEffect, useRef, type KeyboardEvent } from 'react'

type Props = { onSetUp: () => void; onDismiss: () => void }

/** Modal offer to turn on an AI voice: focus starts on Set up, Tab stays inside, Esc dismisses. */
export default function GeminiVoicePrompt({ onSetUp, onDismiss }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const setUpRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    setUpRef.current?.focus()
    return () => {
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onDismiss()
      return
    }
    if (e.key !== 'Tab') return
    const buttons = Array.from(dialogRef.current?.querySelectorAll('button') ?? [])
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onMouseDown={onDismiss}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-prompt-title"
        aria-describedby="voice-prompt-body"
        onKeyDown={onKeyDown}
        onMouseDown={(e) => e.stopPropagation()}
        className="clay w-full max-w-md p-6"
      >
        <h2 id="voice-prompt-title" className="text-lg font-semibold text-slate-900 dark:text-white">
          Hear recordings with an AI voice?
        </h2>
        <p id="voice-prompt-body" className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This module plays recordings. Your browser's voice can be silent or robotic. With a Gemini (free), OpenAI or
          Groq API key, an AI reads each recording in a natural voice instead.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onDismiss} className="clay-btn clay-btn-ghost">
            Use browser voice
          </button>
          <button ref={setUpRef} type="button" onClick={onSetUp} className="clay-btn clay-btn-primary">
            Set up an AI voice
          </button>
        </div>
      </div>
    </div>
  )
}
