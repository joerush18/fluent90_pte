import type { ReadAloud } from '../../content/schema'
import { Instruction, Panel, passageText } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function ReadAloudView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<ReadAloud>) {
  return (
    <div className="space-y-6">
      <Instruction>
        Look at the text below. In 35 seconds, you must read this text aloud as naturally and clearly as possible. You
        have 40 seconds to read aloud.
      </Instruction>
      <SpeakingTask typeId={question.type} strict={strict} disabled={disabled} onSubmit={onSubmit} onSkip={onSkip} submitSignal={submitSignal}>
        <Panel>
          <p className={passageText}>{question.text}</p>
        </Panel>
      </SpeakingTask>
    </div>
  )
}
