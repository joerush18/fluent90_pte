import type { RetellLecture } from '../../content/schema'
import QuestionAudio from '../listening/QuestionAudio'
import { Instruction } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function RetellLectureView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<RetellLecture>) {
  return (
    <div className="space-y-6">
      <Instruction>
        You will hear a lecture. After listening to the lecture, in 10 seconds, please speak into the microphone and
        retell what you have just heard from the lecture in your own words. You will have 40 seconds to give your
        response.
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
