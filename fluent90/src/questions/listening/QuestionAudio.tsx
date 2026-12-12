import AudioPlayerBox from '../../components/flow/AudioPlayerBox'
import type { ListeningAudio } from '../../content/schema'
import type { QuestionTypeId } from '../../domain/types'
import { useQuestionFlow } from '../../flow/useQuestionFlow'

type Props = {
  question: { id: string; type: QuestionTypeId; audio: ListeningAudio }
  strict: boolean
  /** Called each time the recording finishes (e.g. to start a response timer). */
  onEnded?: () => void
}

/**
 * The recording for a listening question. It plays once on load; a replay
 * button appears afterwards in practice mode only. Answering stays open
 * throughout, as in the real test.
 */
export default function QuestionAudio({ question, strict, onEnded }: Props) {
  const flow = useQuestionFlow({ typeId: question.type, strict, hasAudio: true, onAutoSubmit: () => {} })
  const a = question.audio
  return (
    <div role="region" aria-label="Recording">
      <AudioPlayerBox
        key={question.id}
        text={'script' in a ? a.script : undefined}
        turns={'dialogue' in a ? a.dialogue : undefined}
        replayAllowed={flow.replayAllowed}
        onEnded={() => {
          flow.markAudioEnded()
          onEnded?.()
        }}
      />
    </div>
  )
}
