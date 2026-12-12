import { useEffect, useRef, useState, type ReactNode } from 'react'
import { NO_TRANSCRIPTION_NOTICE, speechWillNotBeTranscribed } from '../../audio/speechSupport'
import { useRecorder, type RecordingTake } from '../../audio/useRecorder'
import MicNotice from '../../components/flow/MicNotice'
import { useSubmitSignal } from '../QuestionLayout'
import RecorderBox from '../../components/flow/RecorderBox'
import Timer from '../../components/flow/Timer'
import Button from '../../components/ui/Button'
import { TIMINGS } from '../../domain/questionTypes'
import type { QuestionTypeId } from '../../domain/types'
import { useQuestionFlow } from '../../flow/useQuestionFlow'
import { EMPTY_SPEAKING_RESPONSE, type SpeakingResponse } from '../../scoring/basicSpeaking'

type Props = {
  typeId: QuestionTypeId
  strict: boolean
  disabled: boolean
  onSubmit: (response: SpeakingResponse, recording?: Blob) => void
  onSkip?: () => void
  /** Mock exam: submit now (see QuestionViewProps.submitSignal). */
  submitSignal?: number
  /** The recording to play first (RS, RL, ASQ, SGD, RTS); prep starts when it calls `onEnded`. */
  audio?: (onEnded: () => void) => ReactNode
  /** What stays on screen throughout: text, chart or situation. */
  children?: ReactNode
}

const SILENCE_STOP_SEC = 3

export function toResponse(take: RecordingTake): SpeakingResponse {
  // The meter can miss a quiet voice; if recognition heard words, fall back to the recording length.
  const durationSec = take.speechSec == null || (take.speechSec === 0 && take.transcript) ? take.recordedSec : take.speechSec
  return {
    transcript: take.transcript,
    durationSec,
    speechRecognitionAvailable: take.recognitionAvailable,
    confidences: take.confidences,
    ...(take.pauses != null ? { pauses: take.pauses } : {}),
  }
}

/**
 * The shared speaking flow: (audio →) preparation → recording → submit.
 * Recording starts by itself when preparation ends (after a beep) and stops at
 * the end of the response time or after 3 s of silence, as in the test. In
 * practice mode "Start now" skips the rest of the preparation time.
 */
export default function SpeakingTask({ typeId, strict, disabled, onSubmit, onSkip, submitSignal, audio, children }: Props) {
  const responseSec = TIMINGS[typeId].responseSec ?? 40
  const recorder = useRecorder({ maxSec: responseSec, stopOnSilenceSec: SILENCE_STOP_SEC })
  const stopRef = useRef(recorder.stop)
  stopRef.current = recorder.stop
  const [noTranscription] = useState(speechWillNotBeTranscribed)
  const started = useRef(false)
  const submitted = useRef(false)
  const onSubmitRef = useRef(onSubmit)
  onSubmitRef.current = onSubmit

  const flow = useQuestionFlow({
    typeId,
    strict,
    hasAudio: audio != null,
    // Response time is over: stop recording; submission follows once the take is ready.
    onAutoSubmit: () => stopRef.current(),
    // The response time starts when recording really starts, not while the mic opens or the beep plays.
    holdResponse: recorder.state === 'idle',
  })
  const { phase } = flow

  useEffect(() => {
    if (phase === 'responding' && !started.current) {
      started.current = true
      void recorder.start()
    }
  }, [phase])

  const { take } = recorder
  useEffect(() => {
    if (!take || submitted.current) return
    submitted.current = true
    flow.submit()
    onSubmitRef.current(toResponse(take), take.blob.size > 0 ? take.blob : undefined)
  }, [take])

  // Mock exam Next / section time-out: a running recording is stopped and its take submitted
  // by the effect above; otherwise (still listening, preparing, opening the mic, or no mic)
  // nothing was captured, so an empty response goes in now.
  useSubmitSignal(submitSignal, () => {
    if (submitted.current) return
    if (recorder.state === 'recording' || recorder.stopping) {
      recorder.stop()
      return
    }
    submitted.current = true
    flow.submit()
    onSubmitRef.current(EMPTY_SPEAKING_RESPONSE)
  })

  const elapsed = phase === 'responding' ? responseSec - (flow.remainingSec ?? 0) : responseSec
  // Any stop (Submit, time up, 3 s of silence) hides Submit while the take is collected.
  const stopping = recorder.stopping

  return (
    <div className="space-y-6">
      {audio?.(flow.markAudioEnded)}
      {children}

      {noTranscription && (
        <p role="note" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {NO_TRANSCRIPTION_NOTICE}
        </p>
      )}

      {recorder.state === 'error' && recorder.error ? (
        <MicNotice error={recorder.error} onSkip={onSkip} onRetry={() => void recorder.start()} />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              {phase === 'listening'
                ? 'Listen carefully. Preparation starts when the recording ends.'
                : phase === 'prep'
                  ? 'Recording starts automatically after a short beep.'
                  : stopping
                    ? 'Processing your response…'
                    : phase === 'responding'
                      ? 'Speak now. Recording stops after 3 seconds of silence.'
                      : ''}
            </span>
            <div className="flex items-center gap-3">
              {phase === 'prep' && <Timer seconds={flow.remainingSec} label="Recording in" />}
              {phase === 'responding' && <Timer seconds={flow.remainingSec} label="Time left" />}
              {phase === 'prep' && !strict && !disabled && (
                <Button size="sm" onClick={flow.skipPrep}>
                  Start now
                </Button>
              )}
            </div>
          </div>
          {(phase === 'responding' || phase === 'submitted') && (
            <RecorderBox
              state={recorder.state}
              level={recorder.level}
              elapsedSec={elapsed}
              maxSec={responseSec}
              liveTranscript={recorder.liveTranscript}
            />
          )}
          {phase === 'responding' && recorder.state === 'recording' && !stopping && !disabled && !strict && (
            <div className="flex justify-end">
              <Button variant="primary" className="min-w-32" onClick={() => recorder.stop()}>
                Submit
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
