import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('../../audio/tts', () => ({
  speak: vi.fn(() => new Promise<void>(() => {})),
  speakDialogue: vi.fn(() => new Promise<void>(() => {})),
  cancelSpeech: vi.fn(),
}))
import { speak, speakDialogue } from '../../audio/tts'
import AudioPlayerBox from './AudioPlayerBox'

afterEach(() => {
  vi.clearAllMocks()
  Reflect.deleteProperty(navigator, 'userActivation')
})

const setActivation = (hasBeenActive: boolean) =>
  Object.defineProperty(navigator, 'userActivation', { value: { hasBeenActive, isActive: false }, configurable: true })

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
  it('waits for a Play click when the page has not been clicked yet (Chrome blocks speech then)', async () => {
    setActivation(false)
    const user = userEvent.setup()
    render(<AudioPlayerBox text="Hello there." replayAllowed onEnded={() => {}} />)
    expect(speak).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Play audio' }))
    expect(speak).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Play audio' })).toBeNull()
  })

  it('plays straight away once the page has had a click', () => {
    setActivation(true)
    render(<AudioPlayerBox text="Hello there." replayAllowed onEnded={() => {}} />)
    expect(speak).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Play audio' })).toBeNull()
  })
})
