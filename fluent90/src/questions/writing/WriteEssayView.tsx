import type { WriteEssay } from '../../content/schema'
import { Instruction, Panel } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import WritingResponse from './WritingResponse'

export default function WriteEssayView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<WriteEssay>) {
  return (
    <div className="space-y-6">
      <Instruction>
        You will have 20 minutes to plan, write and revise an essay about the topic below. Your response will be judged
        on how well you develop a position, organize your ideas, present supporting details, and control the elements
        of standard written English. You should write 200–300 words.
      </Instruction>
      <Panel>
        <p className="text-[17px] font-medium leading-8 text-slate-800 dark:text-slate-100">{question.prompt}</p>
      </Panel>
      <WritingResponse
        typeId={question.type}
        strict={strict}
        disabled={disabled}
        onSubmit={onSubmit}
        submitSignal={submitSignal}
        target="200–300 words"
        rows={14}
      />
    </div>
  )
}
