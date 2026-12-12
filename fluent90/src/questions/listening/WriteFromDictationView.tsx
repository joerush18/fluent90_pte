import { useState } from 'react'
import type { WriteFromDictation } from '../../content/schema'
import { tokenize } from '../../scoring/normalize'
import { Instruction, SubmitBar } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import QuestionAudio from './QuestionAudio'

export default function WriteFromDictationView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<WriteFromDictation>) {
  const [text, setText] = useState('')

  return (
    <div className="space-y-6">
      <QuestionAudio question={question} strict={strict} />
      <Instruction>
        You will hear a sentence. Type the sentence in the box below exactly as you hear it. Write as much of the
        sentence as you can.
      </Instruction>
      <textarea
        aria-label="Your answer"
        value={text}
        disabled={disabled}
        rows={3}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-[17px] leading-8 text-slate-800 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-80 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
      />
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal}
        disabled={disabled}
        onSubmit={() => onSubmit(text)}
        hint={`${tokenize(text).length} words`}
      />
    </div>
  )
}
