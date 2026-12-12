import { useMemo, useState, type ReactNode } from 'react'
import type { ReadingMultiple, ReadingSingle } from '../../content/schema'
import type { QuestionTypeId } from '../../domain/types'
import { Instruction, Panel, SubmitBar, passageText } from '../QuestionLayout'
import { seededPermutation } from '../shuffle'
import type { QuestionViewProps } from '../types'

/** Any choice question: multiple answers when the type id ends in "multiple". */
type McQuestion = { id: string; type: QuestionTypeId; prompt: string; options: string[]; passage?: string }

/**
 * Multiple choice, single or multiple answers. Options are displayed in a
 * stable shuffled order; the response holds original option indices.
 * Listening types pass an `audio` player instead of a passage.
 */
export default function ReadingMcView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<ReadingMultiple | ReadingSingle>) {
  return <McBody question={question} strict={strict} submitSignal={submitSignal} disabled={disabled} onSubmit={onSubmit} />
}

export function McBody({
  question,
  disabled,
  onSubmit,
  audio,
  strict = false,
  submitSignal,
}: {
  question: McQuestion
  disabled: boolean
  strict?: boolean
  submitSignal?: number
  onSubmit: (response: number[]) => void
  audio?: ReactNode
}) {
  const multiple = question.type.endsWith('multiple')
  const order = useMemo(() => seededPermutation(question.options.length, question.id), [question])
  const [picked, setPicked] = useState<number[]>([])
  const name = `mc-${question.id}`

  function toggle(i: number) {
    if (!multiple) return setPicked([i])
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
      {question.passage && (
        <Panel>
          <p className={passageText}>{question.passage}</p>
        </Panel>
      )}
      <div className={`space-y-5 ${question.passage ? '' : 'lg:col-span-2'}`}>
        {audio}
        <fieldset className="space-y-3">
          <legend className="mb-1 space-y-1">
            <span className="block text-lg font-semibold text-slate-900 dark:text-slate-50">{question.prompt}</span>
            <span className="block">
              <Instruction>{multiple ? 'Select all the correct responses.' : 'Select one response.'}</Instruction>
            </span>
          </legend>
          {order.map((i, pos) => {
            const checked = picked.includes(i)
            return (
              <label
                key={i}
                className={
                  'group flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ' +
                  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500 ' +
                  (checked
                    ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-500/60 dark:bg-indigo-500/10'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 dark:hover:bg-slate-800/60') +
                  (disabled ? ' cursor-default opacity-90' : '')
                }
              >
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={name}
                  value={i}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggle(i)}
                  aria-label={question.options[i]}
                  className="mt-1 h-4 w-4 shrink-0 accent-indigo-600 focus:outline-none"
                />
                <span className="flex gap-3 text-[15px] leading-6 text-slate-700 dark:text-slate-200">
                  <span aria-hidden className="font-semibold text-slate-500 dark:text-slate-400">
                    {String.fromCharCode(65 + pos)}
                  </span>
                  <span>{question.options[i]}</span>
                </span>
              </label>
            )
          })}
        </fieldset>
        <SubmitBar
          strict={strict}
          submitSignal={submitSignal}
          disabled={disabled}
          onSubmit={() => onSubmit([...picked].sort((a, b) => a - b))}
          hint={multiple ? `${picked.length} selected` : undefined}
        />
      </div>
    </div>
  )
}
