import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/react'

vi.mock('../../audio/tts', () => ({
  speak: vi.fn(() => new Promise<void>(() => {})),
  speakDialogue: vi.fn(() => new Promise<void>(() => {})),
  cancelSpeech: vi.fn(),
}))
import { speakDialogue } from '../../audio/tts'
import AudioPlayerBox from './AudioPlayerBox'

afterEach(() => vi.clearAllMocks())

describe('AudioPlayerBox', () => {
  it('re-rendering with an equal but new turns array does not replay', () => {
    const mk = () => [{ speaker: 1, text: 'Hi' }, { speaker: 2, text: 'Yo' }]
    const { rerender } = render(<AudioPlayerBox turns={mk()} replayAllowed={false} onEnded={() => {}} />)
    rerender(<AudioPlayerBox turns={mk()} replayAllowed={false} onEnded={() => {}} />)
    expect(speakDialogue).toHaveBeenCalledTimes(1)
  })
  it('aborts the dialogue on unmount', () => {
    const { unmount } = render(<AudioPlayerBox turns={[{ speaker: 1, text: 'Hi' }]} replayAllowed={false} onEnded={() => {}} />)
    const signal = vi.mocked(speakDialogue).mock.calls[0][1] as AbortSignal
    expect(signal.aborted).toBe(false)
    unmount()
    expect(signal.aborted).toBe(true)
  })
})
