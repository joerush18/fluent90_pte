import type { SelectMissingWord } from '../../content/schema'
import { McBody } from '../reading/ReadingMcView'
import type { QuestionViewProps } from '../types'
import QuestionAudio from './QuestionAudio'

/** The recording stops before its last words; the options are the only text shown. */
export default function SelectMissingWordView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<SelectMissingWord>) {
  return (
    <McBody
      question={{ ...question, prompt: 'Which option best completes the recording?' }}
      strict={strict}
      submitSignal={submitSignal}
      disabled={disabled}
      onSubmit={onSubmit}
      audio={<QuestionAudio question={question} strict={strict} />}
    />
  )
}
