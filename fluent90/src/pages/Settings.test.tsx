import { StrictMode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadSettings } from '../storage/settings'
import Settings from './Settings'

vi.mock('../audio/cloudVoice', async (orig) => ({ ...(await orig<typeof import('../audio/cloudVoice')>()), voiceClips: vi.fn() }))
import { voiceClips } from '../audio/cloudVoice'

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

    await user.click(screen.getByRole('radio', { name: /^Gemini(?! voice)/ }))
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
    await user.click(screen.getByRole('radio', { name: /^Groq(?! voice)/ }))
    await user.type(screen.getByLabelText('Groq API key'), 'ab')
    const saves = set.mock.calls.filter(([k]) => k === 'fluent90.settings')
    expect(saves).toHaveLength(3)
    expect(JSON.parse(saves[2][1] as string)).toMatchObject({ provider: 'groq', groqKey: 'ab' })
    set.mockRestore()
  })

  describe('listening voice', () => {
    it('defaults to the browser voice; choosing OpenAI asks for an OpenAI key', async () => {
      const user = userEvent.setup()
      render(<Settings />)
      expect(screen.getByRole('radio', { name: /Browser voice/ })).toBeChecked()
      await user.click(screen.getByRole('radio', { name: /^OpenAI voice/ }))
      expect(loadSettings().voice).toBe('openai')
      expect(screen.getByText(/shuts down on 6 January 2027/)).toBeInTheDocument()
      await user.type(screen.getByLabelText('OpenAI API key'), 'voice-key')
      expect(loadSettings().openaiKey).toBe('voice-key')
    })

    it('reuses the scoring key field when the voice provider is also the scoring provider', async () => {
      localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'groq', groqKey: 'g' }))
      const user = userEvent.setup()
      render(<Settings />)
      await user.click(screen.getByRole('radio', { name: /^Groq voice/ }))
      expect(screen.getAllByLabelText('Groq API key')).toHaveLength(1)
      expect(screen.getByRole('button', { name: 'Test voice' })).toBeEnabled()
    })

    it('plays a sample in the chosen voice and says whether it worked', async () => {
      localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'none', groqKey: 'k', voice: 'groq' }))
      vi.mocked(voiceClips).mockResolvedValue([new Blob(['x'], { type: 'audio/wav' })])
      URL.createObjectURL = vi.fn(() => 'blob:sample')
      URL.revokeObjectURL = vi.fn()
      const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
      const user = userEvent.setup()
      render(<Settings />)
      await user.click(screen.getByRole('button', { name: 'Test voice' }))
      expect(voiceClips).toHaveBeenCalledWith('groq', { text: expect.any(String) }, 'k')
      expect(play).toHaveBeenCalled()
      expect(await screen.findByText(/Groq voice works/)).toBeInTheDocument()
    })

    it('shows the reason when the voice test fails', async () => {
      localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'none', geminiKey: 'k', voice: 'gemini' }))
      const { AiError } = await import('../ai/providers/http')
      vi.mocked(voiceClips).mockRejectedValue(new AiError('Gemini voice rejected the request — check your API key in Settings', 'auth'))
      const user = userEvent.setup()
      render(<Settings />)
      await user.click(screen.getByRole('button', { name: 'Test voice' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/rejected the request/)
    })
  })
})
