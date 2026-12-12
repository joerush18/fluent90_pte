import type { AnswerShortQuestion } from '../../content/schema'
import QuestionAudio from '../listening/QuestionAudio'
import { Instruction } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function AnswerShortQuestionView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<AnswerShortQuestion>) {
  return (
    <div className="space-y-6">
      <Instruction>
        You will hear a question. Please give a simple and short answer. Often just one or a few words is enough.
      </Instruction>
      <SpeakingTask
        typeId={question.type}
        strict={strict}
        disabled={disabled}
        onSubmit={onSubmit}
        onSkip={onSkip}
        submitSignal={submitSignal}
        audio={(onEnded) => <QuestionAudio key={question.id} question={question} strict onEnded={onEnded} />}
      />
    </div>
  )
}
