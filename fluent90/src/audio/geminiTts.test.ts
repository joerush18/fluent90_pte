import { GEMINI_TTS_MODEL, cachedSpeech, geminiClips, geminiSpeech, pcmToWav, voiceFor } from './geminiTts'

const b64 = (bytes: number[]) => btoa(String.fromCharCode(...bytes))

function okJson(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })
}

afterEach(() => vi.restoreAllMocks())

describe('geminiSpeech', () => {
  it('sends the text to the interactions endpoint with the key in a header, never in the URL', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      okJson({ steps: [{ type: 'model_output', content: [{ type: 'audio', mime_type: 'audio/wav', data: b64([82, 73, 70, 70]) }] }] }),
    )
    const blob = await geminiSpeech('Hello there.', 'Kore', 'secret-key')
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions')
    expect(url).not.toContain('secret-key')
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-key')
    const body = JSON.parse(init.body as string)
    expect(body.model).toBe(GEMINI_TTS_MODEL)
    expect(body.input[0].content[0]).toMatchObject({ type: 'text', text: 'Hello there.' })
    expect(body.response_format).toEqual({ type: 'audio' })
    expect(body.generation_config.speech_config).toEqual([{ voice: 'Kore' }])
    expect(blob.type).toBe('audio/wav')
    expect(blob.size).toBe(4)
  })

  it('takes the last audio item of the model output', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      okJson({
        steps: [
          { type: 'thought', content: [] },
          { type: 'model_output', content: [{ type: 'audio', data: b64([1]) }, { type: 'audio', data: b64([1, 2, 3]) }] },
        ],
      }),
    )
    expect((await geminiSpeech('Hi.', 'Kore', 'k')).size).toBe(3)
  })

  it('wraps raw 16-bit PCM in a WAV header so an audio element can play it', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      okJson({ steps: [{ type: 'model_output', content: [{ type: 'audio', mime_type: 'audio/l16', data: b64([0, 0, 1, 0]) }] }] }),
    )
    const blob = await geminiSpeech('Hi.', 'Kore', 'k')
    expect(blob.type).toBe('audio/wav')
    expect(blob.size).toBe(44 + 4)
  })

  it('fails with a readable message when there is no key or no audio', async () => {
    await expect(geminiSpeech('Hi.', 'Kore', '  ')).rejects.toThrow(/API key/)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(okJson({ steps: [] }))
    await expect(geminiSpeech('Hi.', 'Kore', 'k')).rejects.toThrow(/no audio/)
  })

  it('points at the key when Google answers 400 (its reply to an invalid key)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 400 }))
    await expect(geminiSpeech('Hi.', 'Kore', 'k')).rejects.toThrow(/check your Gemini API key/)
  })

  it('reports a rate limit in plain words', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 429 }))
    await expect(geminiSpeech('Hi.', 'Kore', 'k')).rejects.toThrow(/rate limit/)
  })
})

describe('pcmToWav', () => {
  it('writes a 44-byte RIFF header for 24 kHz mono 16-bit audio', async () => {
    const wav = pcmToWav(new Uint8Array([0, 0, 1, 0]))
    const v = new DataView(await wav.arrayBuffer())
    expect(String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3))).toBe('RIFF')
    expect(v.getUint32(24, true)).toBe(24000)
    expect(v.getUint16(22, true)).toBe(1)
    expect(v.getUint16(34, true)).toBe(16)
    expect(v.getUint32(40, true)).toBe(4)
  })
})

describe('voiceFor', () => {
  it('gives each speaker its own voice, and the narrator a fixed one', () => {
    expect(voiceFor(undefined)).toBe('Kore')
    expect(new Set([0, 1, 2, 3].map(voiceFor)).size).toBe(4)
  })
})

const audioReply = () =>
  okJson({ steps: [{ type: 'model_output', content: [{ type: 'audio', data: b64([82, 73, 70, 70]) }] }] })

describe('cachedSpeech', () => {
  afterEach(() => Reflect.deleteProperty(globalThis, 'caches'))

  it('makes each clip once and then plays it from the browser cache', async () => {
    const saved = new Map<string, Response>()
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: {
        open: async () => ({
          match: async (k: string) => saved.get(k)?.clone(),
          put: async (k: string, r: Response) => void saved.set(k, r),
        }),
      },
    })
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => audioReply())
    await cachedSpeech('Same text.', 'Kore', 'k')
    const again = await cachedSpeech('Same text.', 'Kore', 'k')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(again.size).toBe(4)
    await cachedSpeech('Other text.', 'Kore', 'k')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('still works where the browser has no cache storage', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => audioReply())
    expect((await cachedSpeech('Hi.', 'Kore', 'k')).size).toBe(4)
  })
})

describe('geminiClips', () => {
  it('makes one clip per discussion turn, in each speaker\'s voice', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => audioReply())
    const clips = await geminiClips({ turns: [{ speaker: 0, text: 'A.' }, { speaker: 1, text: 'B.' }, { speaker: 0, text: 'C.' }] }, 'k')
    expect(clips).toHaveLength(3)
    const voices = fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string).generation_config.speech_config[0].voice)
    expect(voices).toEqual([voiceFor(0), voiceFor(1), voiceFor(0)])
  })

  it('makes a single narrator clip for a script', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => audioReply())
    expect(await geminiClips({ text: 'A lecture.' }, 'k')).toHaveLength(1)
  })
})
