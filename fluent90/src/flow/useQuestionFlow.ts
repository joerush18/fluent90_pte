import { useCallback, useEffect, useRef, useState } from 'react'
import { TIMINGS } from '../domain/questionTypes'
import type { QuestionTypeId } from '../domain/types'

export type FlowPhase = 'listening' | 'prep' | 'responding' | 'submitted'

export interface FlowOptions {
  typeId: QuestionTypeId
  strict: boolean
  hasAudio: boolean
  onAutoSubmit: () => void
  /**
   * While true, the response countdown waits at its full length (speaking: until
   * recording has really started, so a permission prompt or the beep costs no time).
   */
  holdResponse?: boolean
}

export interface FlowState {
  phase: FlowPhase
  /** Seconds left in the current timed phase; null when the phase has no timer. */
  remainingSec: number | null
  skipPrep(): void
  replayAllowed: boolean
  restart(): void
  markAudioEnded(): void
  submit(): void
}

function durationFor(typeId: QuestionTypeId, phase: FlowPhase): number | null {
  const t = TIMINGS[typeId]
  if (phase === 'prep') return t.prepSec ?? null
  if (phase === 'responding') return t.responseSec ?? null
  return null
}

function afterListening(typeId: QuestionTypeId): FlowPhase {
  return TIMINGS[typeId].prepSec ? 'prep' : 'responding'
}

function firstPhase(typeId: QuestionTypeId, hasAudio: boolean): FlowPhase {
  return hasAudio ? 'listening' : afterListening(typeId)
}

export function useQuestionFlow({ typeId, strict, hasAudio, onAutoSubmit, holdResponse = false }: FlowOptions): FlowState {
  const [state, setState] = useState(() => {
    const phase = firstPhase(typeId, hasAudio)
    return { phase, remainingSec: durationFor(typeId, phase), runId: 0 }
  })
  const { phase, runId } = state

  const onAutoSubmitRef = useRef(onAutoSubmit)
  onAutoSubmitRef.current = onAutoSubmit

  const go = useCallback(
    (next: FlowPhase) =>
      setState((s) => ({ phase: next, remainingSec: durationFor(typeId, next), runId: s.runId + 1 })),
    [typeId],
  )

  useEffect(() => {
    const total = durationFor(typeId, phase)
    if (total == null || (phase !== 'prep' && phase !== 'responding')) return
    if (phase === 'responding' && holdResponse) return
    let remaining = total
    const id = setInterval(() => {
      remaining -= 1
      if (remaining > 0) {
        setState((s) => ({ ...s, remainingSec: remaining }))
        return
      }
      clearInterval(id)
      if (phase === 'prep') {
        go('responding')
      } else {
        go('submitted')
        onAutoSubmitRef.current()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [typeId, phase, runId, go, holdResponse])

  return {
    phase,
    remainingSec: state.remainingSec,
    replayAllowed: !strict,
    skipPrep: () => {
      if (!strict && phase === 'prep') go('responding')
    },
    restart: () => {
      if (!strict) go(firstPhase(typeId, hasAudio))
    },
    markAudioEnded: () => {
      if (phase === 'listening') go(afterListening(typeId))
    },
    submit: () => {
      if (phase !== 'submitted') go('submitted')
    },
  }
}
