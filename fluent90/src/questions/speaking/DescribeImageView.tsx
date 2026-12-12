import ImageChart from '../../components/charts/ImageChart'
import type { DescribeImage } from '../../content/schema'
import { Instruction, Panel } from '../QuestionLayout'
import type { QuestionViewProps } from '../types'
import SpeakingTask from './SpeakingTask'

export default function DescribeImageView({ question, strict, disabled, onSubmit, onSkip, submitSignal }: QuestionViewProps<DescribeImage>) {
  return (
    <div className="space-y-6">
      <Instruction>
        Look at the image below. In 25 seconds, please speak into the microphone and describe in detail what the image
        is showing. You will have 40 seconds to give your response.
      </Instruction>
      <SpeakingTask typeId={question.type} strict={strict} disabled={disabled} onSubmit={onSubmit} onSkip={onSkip} submitSignal={submitSignal}>
        <Panel>
          <ImageChart chart={question.chart} className="mx-auto max-w-2xl" />
        </Panel>
      </SpeakingTask>
    </div>
  )
}
