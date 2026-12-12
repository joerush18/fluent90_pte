import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useQuestionFlow } from './useQuestionFlow'
import type { QuestionTypeId } from '../domain/types'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function setup(over: Partial<{ typeId: QuestionTypeId; strict: boolean; hasAudio: boolean }> = {}) {
  const onAutoSubmit = vi.fn()
  const hook = renderHook(() =>
    useQuestionFlow({ typeId: 'read-aloud', strict: false, hasAudio: false, onAutoSubmit, ...over }),
  )
  return { ...hook, onAutoSubmit }
}
const tick = (s: number) => act(() => { vi.advanceTimersByTime(s * 1000) })

describe('useQuestionFlow', () => {
  it('holdResponse keeps the response countdown at full length until released', () => {
    const onAutoSubmit = vi.fn()
    let hold = true
    const { result, rerender } = renderHook(() =>
      useQuestionFlow({ typeId: 'answer-short-question', strict: false, hasAudio: false, onAutoSubmit, holdResponse: hold }),
    )
    tick(3) // prep
    expect(result.current.phase).toBe('responding')
    tick(5) // e.g. a permission prompt
    expect(result.current.remainingSec).toBe(10)
    hold = false
    rerender()
    tick(4)
    expect(result.current.remainingSec).toBe(6)
    tick(6)
    expect(onAutoSubmit).toHaveBeenCalledTimes(1)
  })

  it('relaxed RA: prep 35 -> responding 40 -> submitted, skipPrep jumps to responding', () => {
    const { result, onAutoSubmit } = setup()
    expect(result.current.phase).toBe('prep')
    expect(result.current.remainingSec).toBe(35)
    tick(10)
    expect(result.current.remainingSec).toBe(25)
    act(() => result.current.skipPrep())
    expect(result.current.phase).toBe('responding')
    expect(result.current.remainingSec).toBe(40)
    tick(40)
    expect(result.current.phase).toBe('submitted')
    expect(onAutoSubmit).toHaveBeenCalledTimes(1)
  })

  it('prep runs out into responding without skip', () => {
    const { result } = setup()
    tick(35)
    expect(result.current.phase).toBe('responding')
    expect(result.current.remainingSec).toBe(40)
  })

  it('strict: skipPrep is a no-op and replayAllowed false', () => {
    const { result } = setup({ strict: true })
    expect(result.current.replayAllowed).toBe(false)
    act(() => result.current.skipPrep())
    expect(result.current.phase).toBe('prep')
    tick(5)
    act(() => result.current.restart())
    expect(result.current.remainingSec).toBe(30)
  })

  it('relaxed: replayAllowed true and restart returns to first phase', () => {
    const { result } = setup()
    expect(result.current.replayAllowed).toBe(true)
    tick(36)
    act(() => result.current.restart())
    expect(result.current.phase).toBe('prep')
    expect(result.current.remainingSec).toBe(35)
  })

  it('auto-submit fires once at 0 and nothing fires after', () => {
    const { result, onAutoSubmit } = setup({ typeId: 'answer-short-question' })
    tick(3)
    tick(10)
    expect(onAutoSubmit).toHaveBeenCalledTimes(1)
    tick(100)
    expect(onAutoSubmit).toHaveBeenCalledTimes(1)
    expect(result.current.phase).toBe('submitted')
  })

  it('submit() stops timers; no auto-submit afterwards', () => {
    const { result, onAutoSubmit } = setup({ typeId: 'write-essay' })
    expect(result.current.phase).toBe('responding')
    act(() => result.current.submit())
    expect(result.current.phase).toBe('submitted')
    tick(2000)
    expect(onAutoSubmit).not.toHaveBeenCalled()
  })

  it('listening phase waits for markAudioEnded', () => {
    const { result } = setup({ typeId: 'repeat-sentence', hasAudio: true })
    expect(result.current.phase).toBe('listening')
    tick(100)
    expect(result.current.phase).toBe('listening')
    act(() => result.current.markAudioEnded())
    expect(result.current.phase).toBe('prep')
    expect(result.current.remainingSec).toBe(3)
  })

  it('section-shared types have no item timer', () => {
    const { result, onAutoSubmit } = setup({ typeId: 'reading-mc-single' })
    expect(result.current.phase).toBe('responding')
    expect(result.current.remainingSec).toBeNull()
    tick(5000)
    expect(result.current.phase).toBe('responding')
    expect(onAutoSubmit).not.toHaveBeenCalled()
  })
})
