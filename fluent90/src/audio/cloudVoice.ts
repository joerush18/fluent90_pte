import { AiError, requestBlob } from '../ai/providers/http'
import type { Settings } from '../storage/settings'
import { GEMINI_TTS_MODEL, geminiSpeech, voiceFor as geminiVoiceFor } from './geminiTts'

export type VoiceId = 'gemini' | 'openai' | 'groq'
type Speak = (text: string, voice: string, key: string) => Promise<Blob>

/** OpenAI and Groq share the /audio/speech request shape; the key goes only to that provider, as a Bearer token. */
function audioSpeech(base: string, service: string, model: string, statusHints: Partial<Record<number, string>> = {}): Speak {
  return async (text, voice, key) => {
    const k = key.trim()
    if (!k) throw new AiError(`no ${service.replace(' voice', '')} API key — add one in Settings`, 'auth')
    const blob = await requestBlob(
      `${base}/audio/speech`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, input: text, voice, response_format: 'wav' }),
      },
      { service, statusHints },
    )
    if (!blob.size) throw new AiError(`${service} sent no audio`, 'invalid')
    return new Blob([blob], { type: 'audio/wav' })
  }
}

type Voice = {
  label: string
  model: string
  narrator: string
  speakers: string[]
  speak: Speak
  /** Longest text one request accepts; longer text is split at sentences. */
  maxChars?: number
  /** Send pieces one at a time (gentler on a free tier's request limit). */
  oneAtATime?: boolean
}

/**
 * Checked 2026-12-12:
 * - OpenAI https://developers.openai.com/api/docs/guides/text-to-speech — gpt-4o-mini-tts, wav output;
 *   the page says it shuts down on 6 January 2027, with no replacement on /v1/audio/speech.
 * - Groq https://console.groq.com/docs/text-to-speech/orpheus — canopylabs/orpheus-v1-english, wav only,
 *   input limited to 200 characters.
 */
export const VOICES: Record<VoiceId, Voice> = {
  gemini: {
    label: 'Gemini',
    model: GEMINI_TTS_MODEL,
    narrator: geminiVoiceFor(undefined),
    speakers: [0, 1, 2, 3, 4, 5].map(geminiVoiceFor),
    speak: geminiSpeech,
  },
  openai: {
    label: 'OpenAI',
    model: 'gpt-4o-mini-tts',
    narrator: 'marin',
    speakers: ['cedar', 'coral', 'ash', 'sage', 'verse', 'ballad'],
    speak: audioSpeech('https://api.openai.com/v1', 'OpenAI voice', 'gpt-4o-mini-tts', {
      404: 'OpenAI does not offer that voice model to this key',
    }),
  },
  groq: {
    label: 'Groq',
    model: 'canopylabs/orpheus-v1-english',
    narrator: 'daniel',
    speakers: ['autumn', 'austin', 'diana', 'troy', 'hannah'],
    speak: audioSpeech('https://api.groq.com/openai/v1', 'Groq voice', 'canopylabs/orpheus-v1-english', {
      400: 'Groq refused the voice request — check your key, and accept the Orpheus model terms in the Groq console if it asks',
    }),
    maxChars: 200,
    oneAtATime: true,
  },
}

const KEY_FIELD = { gemini: 'geminiKey', openai: 'openaiKey', groq: 'groqKey' } as const

/** The AI voice to use, or null for the browser voice (none chosen, or no key for the chosen one). */
export function activeVoice(s: Settings): { id: VoiceId; key: string } | null {
  if (!s.voice || s.voice === 'browser') return null
  const key = s[KEY_FIELD[s.voice]]?.trim()
  return key ? { id: s.voice, key } : null
}

/** Splits text into pieces of at most `max` characters: at sentence ends, then commas, then spaces. */
export function splitForVoice(text: string, max: number): string[] {
  const out: string[] = []
  const push = (piece: string, seps: RegExp[]) => {
    piece = piece.trim()
    if (!piece) return
    if (piece.length <= max) {
      const last = out.length - 1
      if (last >= 0 && out[last].length + 1 + piece.length <= max) out[last] += ` ${piece}`
      else out.push(piece)
      return
    }
    const [sep, ...rest] = seps
    if (!sep) {
      for (let i = 0; i < piece.length; i += max) out.push(piece.slice(i, i + max))
      return
    }
    for (const part of piece.split(sep)) push(part, rest)
  }
  push(text, [/(?<=[.!?])\s+/, /(?<=,)\s+/, /\s+/])
  return out
}

/** FNV-1a: a short, stable cache key for a piece of text. */
function hash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36) + text.length.toString(36)
}

const CACHE = 'fluent90-gemini-voice' // name kept so clips cached before OpenAI/Groq were added still play

/** One clip, kept in the browser's Cache Storage so each is made (and paid for) only once. */
export async function cachedSpeech(id: VoiceId, text: string, voice: string, key: string): Promise<Blob> {
  const store = typeof caches === 'undefined' ? null : await caches.open(CACHE).catch(() => null)
  const name = `https://fluent90.invalid/tts/${VOICES[id].model}/${voice}/${hash(text)}`
  const hit = await store?.match(name)
  if (hit) return new Blob([await hit.arrayBuffer()], { type: 'audio/wav' })
  const blob = await VOICES[id].speak(text, voice, key)
  if (store) await store.put(name, new Response(await blob.arrayBuffer(), { headers: { 'Content-Type': 'audio/wav' } })).catch(() => {})
  return blob
}

/** The clips for a recording, in play order: a script in the narrator's voice, a discussion one voice per speaker. */
export async function voiceClips(
  id: VoiceId,
  content: { text?: string; turns?: { speaker: number; text: string }[] },
  key: string,
): Promise<Blob[]> {
  const v = VOICES[id]
  const lines = content.turns?.length
    ? content.turns.map((t) => ({ text: t.text, voice: v.speakers[Math.abs(t.speaker) % v.speakers.length] }))
    : content.text
      ? [{ text: content.text, voice: v.narrator }]
      : []
  const parts = lines.flatMap((l) => (v.maxChars ? splitForVoice(l.text, v.maxChars) : [l.text]).map((text) => ({ text, voice: l.voice })))
  if (!v.oneAtATime) return Promise.all(parts.map((p) => cachedSpeech(id, p.text, p.voice, key)))
  const out: Blob[] = []
  for (const p of parts) out.push(await cachedSpeech(id, p.text, p.voice, key))
  return out
}
