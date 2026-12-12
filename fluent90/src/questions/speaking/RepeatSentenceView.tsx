import type { RepeatSentence } from '../../content/schema'
import QuestionAudio from '../listening/QuestionAudio'
import { Instruction } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function RepeatSentenceView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<RepeatSentence>) {
  return (
    <div className="space-y-6">
      <Instruction>
        You will hear a sentence. Please repeat the sentence exactly as you hear it. You will hear the sentence only
        once.
      </Instruction>
      <SpeakingTask
        typeId={question.type}
        strict={strict}
        disabled={disabled}
        onSubmit={onSubmit}
        onSkip={onSkip}
        submitSignal={submitSignal}
        // Speaking recordings play once: a replay would be picked up by the microphone.
        audio={(onEnded) => <QuestionAudio key={question.id} question={question} strict onEnded={onEnded} />}
      />
    </div>
  )
}
