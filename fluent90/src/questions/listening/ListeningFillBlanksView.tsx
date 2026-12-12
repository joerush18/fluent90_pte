import { Fragment, useMemo, useState } from 'react'
import type { ListeningFillBlanks } from '../../content/schema'
import { splitBlanks } from '../blanks'
import { Instruction, Panel, SubmitBar, passageText } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import QuestionAudio from './QuestionAudio'

/** Type the missing words into the transcript while (or after) listening. */
export default function ListeningFillBlanksView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<ListeningFillBlanks>) {
  const parts = useMemo(() => splitBlanks(question.transcript), [question.transcript])
  const [values, setValues] = useState<string[]>(() => question.answers.map(() => ''))
  const filled = values.filter((v) => v.trim()).length

  return (
    <div className="space-y-6">
      <QuestionAudio question={question} strict={strict} />
      <Instruction>You will hear a recording. Type the missing words in each blank.</Instruction>
      <Panel>
        <p className={passageText}>
          {parts.map((part, k) =>
            typeof part === 'string' ? (
              <Fragment key={k}>{part}</Fragment>
            ) : (
              <input
                key={k}
                type="text"
                aria-label={`Blank ${part + 1}`}
                value={values[part] ?? ''}
                disabled={disabled}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                onChange={(e) => setValues((v) => v.map((x, i) => (i === part ? e.target.value : x)))}
                className={
                  'mx-1 inline-block h-8 w-32 rounded-lg border px-2 align-middle text-[15px] ' +
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-80 ' +
                  (values[part]
                    ? 'border-indigo-300 bg-indigo-50 font-medium text-indigo-900 dark:border-indigo-500/50 dark:bg-indigo-500/15 dark:text-indigo-100'
                    : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200')
                }
              />
            ),
          )}
        </p>
      </Panel>
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal}
        disabled={disabled}
        onSubmit={() => onSubmit(values.map((v) => v.trim()))}
        hint={`${filled} of ${values.length} blanks filled`}
      />
    </div>
  )
}
