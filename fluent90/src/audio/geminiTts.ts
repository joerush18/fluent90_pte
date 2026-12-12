import { AiError, pick, requestJson } from '../ai/providers/http'

/**
 * Gemini text-to-speech (the student's own key). The key goes only to
 * generativelanguage.googleapis.com, in the x-goog-api-key header.
 */
export const GEMINI_TTS_MODEL = 'gemini-3.8-flash-lite-tts'
const URL_ = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const opts = { service: 'Gemini voice', statusHints: {
    400: 'Gemini voice refused the request — check your Gemini API key in Settings',
    404: 'Gemini does not offer that voice model to this key',
  },
}

const NARRATOR = 'Kore'
const SPEAKERS = ['Puck', 'Aoede', 'Charon', 'Leda', 'Fenrir', 'Zephyr']

/** Narrator voice for a script; a distinct voice per discussion speaker. */
export function voiceFor(speaker: number | undefined): string {
  return speaker === undefined ? NARRATOR : SPEAKERS[Math.abs(speaker) % SPEAKERS.length]
}

/** Raw 24 kHz mono 16-bit little-endian PCM → a playable WAV file. */
export function pcmToWav(pcm: Uint8Array, sampleRate = 24000): Blob {
  const h = new DataView(new ArrayBuffer(44))
  const tag = (o: number, s: string) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)))
  tag(0, 'RIFF')
  h.setUint32(4, 36 + pcm.length, true)
  tag(8, 'WAVE')
  tag(12, 'fmt ')
  h.setUint32(16, 16, true)
  h.setUint16(20, 1, true) // PCM
  h.setUint16(22, 1, true) // mono
  h.setUint32(24, sampleRate, true)
  h.setUint32(28, sampleRate * 2, true)
  h.setUint16(32, 2, true)
  h.setUint16(34, 16, true)
  tag(36, 'data')
  h.setUint32(40, pcm.length, true)
  return new Blob([h.buffer, pcm as BlobPart], { type: 'audio/wav' })
}

function fromBase64(data: string): Uint8Array {
  const bin = atob(data)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** Speaks `text` in `voice` and returns a WAV blob. Throws AiError with a readable message. */
export async function geminiSpeech(text: string, voice: string, key: string): Promise<Blob> {
  const k = key.trim()
  if (!k) throw new AiError('no Gemini API key — add one in Settings', 'auth')
  const data = await requestJson(
    URL_,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
      body: JSON.stringify({
        model: GEMINI_TTS_MODEL,
        input: [{ type: 'user_input', content: [{ type: 'text', text }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice }] },
      }),
    },
    opts,
  )
  const steps = pick(data, 'steps')
  const audio = (Array.isArray(steps) ? steps : [])
    .filter((s) => pick(s, 'type') === 'model_output')
    .flatMap((s) => {
      const c = pick(s, 'content')
      return Array.isArray(c) ? c : []
    })
    .filter((c) => pick(c, 'type') === 'audio' && typeof pick(c, 'data') === 'string')
    .at(-1)
  if (!audio) throw new AiError('Gemini voice sent no audio', 'invalid')
  const bytes = fromBase64(pick(audio, 'data') as string)
  const mime = String(pick(audio, 'mime_type') ?? 'audio/wav')
  return /l16|pcm/i.test(mime) ? pcmToWav(bytes) : new Blob([bytes as BlobPart], { type: 'audio/wav' })
}

