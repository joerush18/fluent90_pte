import { StrictMode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadSettings } from '../storage/settings'
import Settings from './Settings'

vi.mock('../audio/geminiTts', () => ({ geminiSpeech: vi.fn() }))
import { geminiSpeech } from '../audio/geminiTts'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('Settings page', () => {
  it('saves a Gemini key locally, tests it and removes it', async () => {
    const fetch = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetch)
    const user = userEvent.setup()
    render(<Settings />)
    expect(screen.getByText(/Keys stay in this browser only/)).toBeInTheDocument()
    expect(screen.getByText(/Recordings are not included/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /Gemini/ }))
    const key = screen.getByLabelText('Gemini API key')
    expect(key).toHaveAttribute('type', 'password')
    expect(key).toHaveAttribute('autocomplete', 'off')
    await user.type(key, 'test-key')
    expect(loadSettings()).toMatchObject({ provider: 'gemini', geminiKey: 'test-key' })

    await user.click(screen.getByRole('button', { name: 'Show' }))
    expect(key).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Test connection' }))
    expect(await screen.findByText('Connected to Gemini.')).toBeInTheDocument()
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url.startsWith('https://generativelanguage.googleapis.com/')).toBe(true)
    expect(url).not.toContain('test-key')
    expect(new Headers(init.headers).get('x-goog-api-key')).toBe('test-key')

    await user.click(screen.getByRole('button', { name: 'Remove keys' }))
    expect(loadSettings().geminiKey).toBeUndefined()
    expect(screen.getByLabelText('Gemini API key')).toHaveValue('')
  })

  it('shows the Ollama guide and reports a failed connection', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    const user = userEvent.setup()
    render(<Settings />)
    await user.click(screen.getByRole('radio', { name: /Ollama/ }))
    expect(screen.getByText('OLLAMA_ORIGINS=* ollama serve')).toBeInTheDocument()
    expect(screen.getByText(`OLLAMA_ORIGINS=${window.location.origin} ollama serve`)).toBeInTheDocument()
    expect(screen.getByText(/Quit the Ollama desktop app/)).toBeInTheDocument()
    expect(screen.getByText(/access devices on your local\s+network, allow it/)).toBeInTheDocument()
    expect(screen.getByText(/^ollama pull /)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Test connection' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('OLLAMA_ORIGINS')
  })

  it('saves each change exactly once, outside the state updater', async () => {
    const set = vi.spyOn(Storage.prototype, 'setItem')
    const user = userEvent.setup()
    // StrictMode calls state updaters twice: a save inside one would run twice.
    render(
      <StrictMode>
        <Settings />
      </StrictMode>,
    )
    await user.click(screen.getByRole('radio', { name: /Groq/ }))
    await user.type(screen.getByLabelText('Groq API key'), 'ab')
    const saves = set.mock.calls.filter(([k]) => k === 'fluent90.settings')
    expect(saves).toHaveLength(3)
    expect(JSON.parse(saves[2][1] as string)).toMatchObject({ provider: 'groq', groqKey: 'ab' })
    set.mockRestore()
  })

  describe('listening voice', () => {
    it('turns on the Gemini voice and asks for a key when none is saved', async () => {
      const user = userEvent.setup()
      render(<Settings />)
      const box = screen.getByRole('checkbox', { name: 'Use Gemini voice for listening audio' })
      expect(box).not.toBeChecked()
      await user.click(box)
      expect(loadSettings().geminiVoice).toBe(true)
      await user.type(screen.getByLabelText('Gemini API key'), 'voice-key')
      expect(loadSettings().geminiKey).toBe('voice-key')
    })

    it('plays a sample with Test voice and says whether it worked', async () => {
      localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'none', geminiKey: 'k', geminiVoice: true }))
      vi.mocked(geminiSpeech).mockResolvedValue(new Blob(['x'], { type: 'audio/wav' }))
      URL.createObjectURL = vi.fn(() => 'blob:sample')
      URL.revokeObjectURL = vi.fn()
      const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
      const user = userEvent.setup()
      render(<Settings />)
      await user.click(screen.getByRole('button', { name: 'Test voice' }))
      expect(geminiSpeech).toHaveBeenCalledWith(expect.any(String), expect.any(String), 'k')
      expect(play).toHaveBeenCalled()
      expect(await screen.findByText(/Gemini voice works/)).toBeInTheDocument()
    })

    it('shows the reason when the voice test fails', async () => {
      localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'none', geminiKey: 'k', geminiVoice: true }))
      const { AiError } = await import('../ai/providers/http')
      vi.mocked(geminiSpeech).mockRejectedValue(new AiError('Gemini voice rejected the request — check your API key in Settings', 'auth'))
      const user = userEvent.setup()
      render(<Settings />)
      await user.click(screen.getByRole('button', { name: 'Test voice' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/rejected the request/)
    })
  })
})
