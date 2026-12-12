import type { SummarizeWrittenText } from '../../content/schema'
import { Instruction, Panel, passageText } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import WritingResponse from './WritingResponse'

export default function SummarizeWrittenTextView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<SummarizeWrittenText>) {
  return (
    <div className="space-y-6">
      <Instruction>
        Read the passage below and summarize it using one sentence. Type your response in the box at the bottom of
        the screen. You have 10 minutes to finish this task. Your response will be judged on the quality of your
        writing and on how well your response presents the key points in the passage.
      </Instruction>
      <Panel>
        <div className={`space-y-4 ${passageText}`}>
          {question.passage.split(/\n\s*\n/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </Panel>
      <WritingResponse
        typeId={question.type}
        strict={strict}
        disabled={disabled}
        onSubmit={onSubmit}
        submitSignal={submitSignal}
        target="one sentence, 5–75 words"
        rows={4}
      />
    </div>
  )
}
