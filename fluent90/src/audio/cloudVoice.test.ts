import { activeVoice, cachedSpeech, splitForVoice, voiceClips, VOICES } from './cloudVoice'

const b64 = (bytes: number[]) => btoa(String.fromCharCode(...bytes))
const geminiReply = () =>
  new Response(JSON.stringify({ steps: [{ type: 'model_output', content: [{ type: 'audio', data: b64([82, 73, 70, 70]) }] }] }), { status: 200 })
const wavReply = () => new Response(new Uint8Array([82, 73, 70, 70, 0, 0]), { status: 200, headers: { 'Content-Type': 'audio/wav' } })
const body = (init: unknown) => JSON.parse((init as RequestInit).body as string)

afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(globalThis, 'caches')
})

describe('activeVoice', () => {
  const base = { provider: 'none' as const, ollamaUrl: '' }
  it('needs both a chosen AI voice and that provider\'s key', () => {
    expect(activeVoice(base)).toBeNull()
    expect(activeVoice({ ...base, voice: 'openai' })).toBeNull()
    expect(activeVoice({ ...base, voice: 'openai', openaiKey: ' ok ' })).toEqual({ id: 'openai', key: 'ok' })
    expect(activeVoice({ ...base, voice: 'groq', groqKey: 'g' })).toEqual({ id: 'groq', key: 'g' })
    expect(activeVoice({ ...base, voice: 'gemini', geminiKey: 'm' })).toEqual({ id: 'gemini', key: 'm' })
    expect(activeVoice({ ...base, voice: 'browser', geminiKey: 'm' })).toBeNull()
  })
})

describe('OpenAI and Groq voices', () => {
  it('OpenAI posts to /audio/speech with a Bearer key and gets WAV back', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => wavReply())
    const [clip] = await voiceClips('openai', { text: 'A lecture.' }, 'sk-1')
    const [url, init] = f.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.openai.com/v1/audio/speech')
    expect(url).not.toContain('sk-1')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer sk-1')
    expect(body(init)).toEqual({ model: 'gpt-4o-mini-tts', input: 'A lecture.', voice: VOICES.openai.narrator, response_format: 'wav' })
    expect(clip.type).toBe('audio/wav')
    expect(clip.size).toBe(6)
  })

  it('Groq splits long scripts into pieces of at most 200 characters, read in order', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => wavReply())
    const sentence = 'This sentence is about sixty characters long, more or less. '
    const clips = await voiceClips('groq', { text: sentence.repeat(7).trim() }, 'gk')
    const inputs = f.mock.calls.map(([, init]) => body(init).input as string)
    expect(String(f.mock.calls[0][0])).toBe('https://api.groq.com/openai/v1/audio/speech')
    expect(body(f.mock.calls[0][1]).model).toBe('canopylabs/orpheus-v1-english')
    expect(inputs.every((t) => t.length <= 200)).toBe(true)
    expect(inputs.join(' ')).toBe(sentence.repeat(7).trim())
    expect(clips).toHaveLength(inputs.length)
  })

  it('gives each discussion speaker their own voice on every provider', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => wavReply())
    await voiceClips('openai', { turns: [{ speaker: 0, text: 'A.' }, { speaker: 1, text: 'B.' }, { speaker: 0, text: 'C.' }] }, 'k')
    const v = f.mock.calls.map(([, init]) => body(init).voice)
    expect(v[0]).toBe(v[2])
    expect(v[0]).not.toBe(v[1])
  })

  it('names the provider in errors and points at the key on 401', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('{}', { status: 401 }))
    await expect(voiceClips('groq', { text: 'Hi.' }, 'k')).rejects.toThrow(/Groq voice rejected the request — check your API key/)
    await expect(voiceClips('openai', { text: 'Hi.' }, '')).rejects.toThrow(/no OpenAI API key/)
  })
})

describe('splitForVoice', () => {
  it('keeps short text whole and breaks a long sentence at commas or spaces', () => {
    expect(splitForVoice('Short one. Two.', 200)).toEqual(['Short one. Two.'])
    const long = `${'word '.repeat(60).trim()}.`
    const parts = splitForVoice(long, 200)
    expect(parts.every((p) => p.length <= 200)).toBe(true)
    expect(parts.join(' ')).toBe(long)
  })
})

describe('cachedSpeech', () => {
  it('makes each clip once per provider and voice, then plays it from the browser cache', async () => {
    const saved = new Map<string, Response>()
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: { open: async () => ({ match: async (k: string) => saved.get(k)?.clone(), put: async (k: string, r: Response) => void saved.set(k, r) }) },
    })
    const f = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => geminiReply())
    await cachedSpeech('gemini', 'Same text.', 'Kore', 'k')
    expect((await cachedSpeech('gemini', 'Same text.', 'Kore', 'k')).size).toBe(4)
    expect(f).toHaveBeenCalledTimes(1)
    f.mockImplementation(async () => wavReply())
    await cachedSpeech('openai', 'Same text.', 'Kore', 'k')
    expect(f).toHaveBeenCalledTimes(2)
  })

  it('still works where the browser has no cache storage', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => geminiReply())
    expect((await cachedSpeech('gemini', 'Hi.', 'Kore', 'k')).size).toBe(4)
  })
})
