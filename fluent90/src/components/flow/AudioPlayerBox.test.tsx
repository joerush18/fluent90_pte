import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('../../audio/tts', () => ({
  speak: vi.fn(() => new Promise<void>(() => {})),
  speakDialogue: vi.fn(() => new Promise<void>(() => {})),
  cancelSpeech: vi.fn(),
}))
vi.mock('../../audio/cloudVoice', async (orig) => ({ ...(await orig<typeof import('../../audio/cloudVoice')>()), voiceClips: vi.fn() }))
vi.mock('../../storage/settings', () => ({ loadSettings: vi.fn(() => ({ provider: 'none', ollamaUrl: '' })) }))
import { voiceClips } from '../../audio/cloudVoice'
import { loadSettings } from '../../storage/settings'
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

  describe('with the Gemini voice on', () => {
    const geminiOn = () =>
      vi.mocked(loadSettings).mockReturnValue({ provider: 'none', ollamaUrl: '', geminiKey: 'k', voice: 'gemini' })
    afterEach(() => vi.mocked(loadSettings).mockReturnValue({ provider: 'none', ollamaUrl: '' }))

    it('prepares the clip with Gemini, then plays it as a sound file instead of browser speech', async () => {
      geminiOn()
      vi.mocked(voiceClips).mockResolvedValue([new Blob(['x'], { type: 'audio/wav' })])
      URL.createObjectURL = vi.fn(() => 'blob:clip')
      URL.revokeObjectURL = vi.fn()
      const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
      render(<AudioPlayerBox text="A lecture." replayAllowed onEnded={() => {}} />)
      expect(screen.getByText('Preparing audio…')).toBeInTheDocument()
      expect(voiceClips).toHaveBeenCalledWith('gemini', { text: 'A lecture.', turns: undefined }, 'k')
      await vi.waitFor(() => expect(play).toHaveBeenCalled())
      expect(screen.getByText('Playing…')).toBeInTheDocument()
      expect(speak).not.toHaveBeenCalled()
    })

    it('falls back to the browser voice and says why when Gemini fails', async () => {
      geminiOn()
      vi.mocked(voiceClips).mockRejectedValue(new Error('Gemini voice rate limit reached — wait a minute and try again'))
      render(<AudioPlayerBox text="A lecture." replayAllowed onEnded={() => {}} />)
      expect(await screen.findByText(/rate limit reached/)).toBeInTheDocument()
      expect(screen.getByText(/Using the browser voice/)).toBeInTheDocument()
      expect(speak).toHaveBeenCalledTimes(1)
    })

    it('uses the chosen provider\'s voice and key (Groq here)', () => {
      vi.mocked(loadSettings).mockReturnValue({ provider: 'none', ollamaUrl: '', voice: 'groq', groqKey: 'g', geminiKey: 'k' })
      vi.mocked(voiceClips).mockReturnValue(new Promise(() => {}))
      render(<AudioPlayerBox text="A lecture." replayAllowed onEnded={() => {}} />)
      expect(voiceClips).toHaveBeenCalledWith('groq', { text: 'A lecture.', turns: undefined }, 'g')
    })

    it('uses browser speech when the switch is on but no key is saved', () => {
      vi.mocked(loadSettings).mockReturnValue({ provider: 'none', ollamaUrl: '', voice: 'gemini' })
      render(<AudioPlayerBox text="A lecture." replayAllowed onEnded={() => {}} />)
      expect(voiceClips).not.toHaveBeenCalled()
      expect(speak).toHaveBeenCalledTimes(1)
    })
  })
})
