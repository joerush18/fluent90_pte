import { Fragment, useMemo, useState } from 'react'
import type { HighlightIncorrectWords } from '../../content/schema'
import { audioText } from '../../content/validate'
import { tokenize } from '../../scoring/normalize'
import { Instruction, Panel, SubmitBar, passageText } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import QuestionAudio from './QuestionAudio'

type Mark = 'correct' | 'missed' | 'wrong' | 'none'

const MARK_STYLE: Record<Mark, string> = {
  correct: 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-100',
  missed: 'bg-amber-50 text-amber-900 underline decoration-amber-500 decoration-2 underline-offset-4 ring-1 ring-amber-300 dark:bg-amber-500/15 dark:text-amber-100',
  wrong: 'bg-rose-100 text-rose-900 line-through decoration-rose-500 ring-1 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-100',
  none: '',
}

const MARK_LABEL: Record<Exclude<Mark, 'none'>, string> = {
  correct: 'correctly identified',
  missed: 'missed',
  wrong: 'not an error',
}

/**
 * Click the words in the transcript that differ from the recording.
 * Each correct click scores +1 and each wrong click −1 (floored at 0).
 * Once locked, words are marked correct, missed or wrong, with what was said.
 */
export default function HighlightIncorrectWordsView({
  question,
  strict,
  disabled,
  onSubmit,
  submitSignal,
}: QuestionViewProps<HighlightIncorrectWords>) {
  const words = useMemo(() => tokenize(question.displayed), [question.displayed])
  const spoken = useMemo(() => tokenize(audioText(question.audio)), [question.audio])
  const [picked, setPicked] = useState<Set<number>>(() => new Set())

  function toggle(i: number) {
    setPicked((p) => {
      const next = new Set(p)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  function markOf(i: number): Mark {
    if (!disabled) return 'none'
    const isError = question.incorrectIndices.includes(i)
    if (picked.has(i)) return isError ? 'correct' : 'wrong'
    return isError ? 'missed' : 'none'
  }

  return (
    <div className="space-y-6">
      <QuestionAudio question={question} strict={strict} />
      <Instruction>
        You will hear a recording. Below is a transcript of the recording. Some words in the transcript differ from
        what the speaker said. Click on the words that are different.
      </Instruction>
      <Panel>
        <p role="group" aria-label="Transcript" className={passageText}>
          {words.map((w, i) => {
            const mark = markOf(i)
            const on = picked.has(i)
            const showSaid = mark === 'correct' || mark === 'missed'
            return (
              <Fragment key={i}>
                <button
                  type="button"
                  aria-pressed={on}
                  data-mark={mark}
                  disabled={disabled}
                  onClick={() => toggle(i)}
                  className={
                    'rounded-md px-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-default ' +
                    (mark !== 'none'
                      ? MARK_STYLE[mark]
                      : on
                        ? 'bg-amber-200 text-slate-900 dark:bg-amber-400/30 dark:text-amber-50'
                        : 'enabled:hover:bg-slate-100 dark:enabled:hover:bg-slate-800')
                  }
                >
                  {w}
                  {mark !== 'none' && <span className="sr-only">{` (${MARK_LABEL[mark]})`}</span>}
                </button>
                {showSaid && (
                  <span className="ml-1 rounded bg-slate-100 px-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <span className="sr-only">said: </span>
                    {spoken[i]}
                  </span>
                )}{' '}
              </Fragment>
            )
          })}
        </p>
      </Panel>
      {disabled && (
        <ul className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400" aria-label="Key">
          <li><span className={`rounded px-1 ${MARK_STYLE.correct}`}>word</span> correctly identified (+1)</li>
          <li><span className={`rounded px-1 ${MARK_STYLE.missed}`}>word</span> missed</li>
          <li><span className={`rounded px-1 ${MARK_STYLE.wrong}`}>word</span> not an error (−1)</li>
        </ul>
      )}
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal}
        disabled={disabled}
        onSubmit={() => onSubmit([...picked].sort((a, b) => a - b))}
        hint={`${picked.size} selected`}
      />
    </div>
  )
}
