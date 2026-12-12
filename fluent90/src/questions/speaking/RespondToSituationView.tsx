import type { RespondToSituation } from '../../content/schema'
import QuestionAudio from '../listening/QuestionAudio'
import { Instruction, Panel, passageText } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function RespondToSituationView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<RespondToSituation>) {
  // The situation is both shown and spoken.
  const spoken = { id: question.id, type: question.type, audio: { script: question.situation } }
  return (
    <div className="space-y-6">
      <Instruction>
        Listen to and read a description of a situation. You will have 20 seconds to think about your answer. Then you
        will hear a beep. You will have 40 seconds to answer the question. Please answer as completely as you can.
      </Instruction>
      <SpeakingTask
        typeId={question.type}
        strict={strict}
        disabled={disabled}
        onSubmit={onSubmit}
        onSkip={onSkip}
        submitSignal={submitSignal}
        audio={(onEnded) => <QuestionAudio key={question.id} question={spoken} strict onEnded={onEnded} />}
      >
        <Panel>
          <p className={passageText}>{question.situation}</p>
        </Panel>
      </SpeakingTask>
    </div>
  )
}
