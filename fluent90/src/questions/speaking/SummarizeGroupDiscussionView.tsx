import type { SummarizeGroupDiscussion } from '../../content/schema'
import QuestionAudio from '../listening/QuestionAudio'
import { Instruction } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function SummarizeGroupDiscussionView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<SummarizeGroupDiscussion>) {
  return (
    <div className="space-y-6">
      <Instruction>
        You will hear three people having a discussion. When you hear the beep, summarize the whole discussion. You
        will have 10 seconds to prepare and 2 minutes to give your response.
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
