import type { HighlightCorrectSummary } from '../../content/schema'
import { McBody } from '../reading/ReadingMcView'
import type { QuestionViewProps } from '../types'
import QuestionAudio from './QuestionAudio'

export default function HighlightCorrectSummaryView({
  question,
  strict,
  disabled,
  onSubmit,
  submitSignal,
}: QuestionViewProps<HighlightCorrectSummary>) {
  return (
    <McBody
      question={{ ...question, prompt: 'Which paragraph best relates to the recording?' }}
      strict={strict}
      submitSignal={submitSignal}
      disabled={disabled}
      onSubmit={onSubmit}
      audio={<QuestionAudio question={question} strict={strict} />}
    />
  )
}
