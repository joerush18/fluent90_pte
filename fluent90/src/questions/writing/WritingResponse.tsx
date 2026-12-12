import { useEffect, useRef, useState, type ReactNode } from 'react'
import Timer from '../../components/flow/Timer'
import type { QuestionTypeId } from '../../domain/types'
import { useQuestionFlow } from '../../flow/useQuestionFlow'
import { countWords } from '../../scoring/basicWriting'
import { loadWordList } from '../../scoring/wordlist'
import { SubmitBar } from '../QuestionLayout'

type Props = {
  typeId: QuestionTypeId
  strict: boolean
  disabled: boolean
  onSubmit: (response: string) => void
  submitSignal?: number
  /** Word target shown next to the count, e.g. "200–300 words". */
  target: string
  rows: number
  /**
   * For SST: renders the recording. The response timer starts when it calls
   * `onAudioEnded`; typing (note-taking) is allowed throughout, as in the test.
   */
  audio?: (onAudioEnded: () => void) => ReactNode
}

/**
 * The response box shared by SWT, WE and SST: a plain textarea (no browser
 * spell check or autocorrect, as in the test centre), a live word count and the
 * item timer, which auto-submits whatever has been typed when it reaches 0.
 */
export default function WritingResponse({ typeId, strict, disabled, onSubmit, submitSignal, target, rows, audio }: Props) {
  const [text, setText] = useState('')
  const textRef = useRef(text)
  textRef.current = text
  const submitted = useRef(false)

  // Fetch the spelling word list while the user writes, so scoring is instant.
  useEffect(() => {
    loadWordList().catch(() => {})
  }, [])

  const submitOnce = () => {
    if (submitted.current) return
    submitted.current = true
    onSubmit(textRef.current)
  }

  const flow = useQuestionFlow({ typeId, strict, hasAudio: audio != null, onAutoSubmit: submitOnce })
  const words = countWords(text)

  return (
    <div className="space-y-4">
      {audio?.(flow.markAudioEnded)}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {flow.phase === 'listening' ? 'The timer starts when the recording ends.' : `Target: ${target}`}
        </span>
        <Timer seconds={flow.phase === 'responding' ? flow.remainingSec : null} label="Time left" />
      </div>
      <textarea
        aria-label="Your response"
        value={text}
        disabled={disabled}
        rows={rows}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
        className="w-full resize-y rounded-2xl border border-slate-300 bg-white p-4 text-[17px] leading-8 text-slate-800 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-80 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
      />
      <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">{`Word count: ${words}`}</p>
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal}
        disabled={disabled}
        onSubmit={() => {
          flow.submit()
          submitOnce()
        }}
      />
    </div>
  )
}
