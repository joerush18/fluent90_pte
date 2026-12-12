import type { SummarizeSpokenText } from '../../content/schema'
import QuestionAudio from '../listening/QuestionAudio'
import { Instruction } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import WritingResponse from './WritingResponse'

export default function SummarizeSpokenTextView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<SummarizeSpokenText>) {
  return (
    <div className="space-y-6">
      <Instruction>
        You will hear a short lecture. Write a summary for a fellow student who was not present at the lecture. The
        summary should be 50–70 words. You have 10 minutes to finish this task. Your response will be judged on the
        quality of your writing and on how well your response presents the key points presented in the lecture.
      </Instruction>
      <WritingResponse
        typeId={question.type}
        strict={strict}
        disabled={disabled}
        onSubmit={onSubmit}
        submitSignal={submitSignal}
        target="50–70 words"
        rows={6}
        audio={(onAudioEnded) => (
          <QuestionAudio key={question.id} question={question} strict={strict} onEnded={onAudioEnded} />
        )}
      />
    </div>
  )
}
