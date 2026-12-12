import { GEMINI_TTS_MODEL, geminiSpeech, pcmToWav, voiceFor } from './geminiTts'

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

