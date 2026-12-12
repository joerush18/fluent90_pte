import { Fragment, useMemo, useState } from 'react'
import type { RwFillBlanks } from '../../content/schema'
import { splitBlanks } from '../blanks'
import { Instruction, Panel, SubmitBar, passageText } from '../QuestionLayout'
import { seededShuffle } from '../shuffle'
import type { QuestionViewProps } from '../types'

export default function RwFillBlanksView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<RwFillBlanks>) {
  const parts = useMemo(() => splitBlanks(question.passage), [question.passage])
  const options = useMemo(
    () => question.blanks.map((b, i) => seededShuffle(b.options, `${question.id}:${i}`)),
    [question],
  )
  const [values, setValues] = useState<string[]>(() => question.blanks.map(() => ''))
  const filled = values.filter(Boolean).length

  return (
    <div className="space-y-6">
      <Instruction>
        There are some words missing in the following text. Select the most appropriate option for each blank.
      </Instruction>
      <Panel>
        <p className={passageText}>
          {parts.map((part, k) =>
            typeof part === 'string' ? (
              <Fragment key={k}>{part}</Fragment>
            ) : (
              <select
                key={k}
                aria-label={`Blank ${part + 1}`}
                value={values[part] ?? ''}
                disabled={disabled}
                onChange={(e) => setValues((v) => v.map((x, i) => (i === part ? e.target.value : x)))}
                className={
                  'mx-1 inline-block rounded-lg border py-0.5 pl-2 pr-7 align-baseline text-[15px] leading-7 ' +
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-80 ' +
                  (values[part]
                    ? 'border-indigo-300 bg-indigo-50 font-medium text-indigo-900 dark:border-indigo-500/50 dark:bg-indigo-500/15 dark:text-indigo-100'
                    : 'border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400')
                }
              >
                <option value="">{' '}</option>
                {options[part]?.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ),
          )}
        </p>
      </Panel>
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal}
        disabled={disabled}
        onSubmit={() => onSubmit(values)}
        hint={`${filled} of ${values.length} blanks filled`}
      />
    </div>
  )
}
