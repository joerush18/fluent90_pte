import type { ListeningMultiple, ListeningSingle } from '../../content/schema'
import { McBody } from '../reading/ReadingMcView'
import type { QuestionViewProps } from '../types'
import QuestionAudio from './QuestionAudio'

/** Listening multiple choice (single or multiple answers): the shared MC body with a recording. */
export default function ListeningMcView({
  question,
  strict,
  disabled,
  onSubmit,
  submitSignal,
}: QuestionViewProps<ListeningMultiple | ListeningSingle>) {
  return (
    <McBody
      question={question}
      strict={strict}
      submitSignal={submitSignal}
      disabled={disabled}
      onSubmit={onSubmit}
      audio={<QuestionAudio question={question} strict={strict} />}
    />
  )
}
