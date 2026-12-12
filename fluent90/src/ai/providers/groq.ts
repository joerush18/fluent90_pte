import type { Settings } from '../../storage/settings'
import { buildPrompt } from '../prompts'
import { DEFAULT_MODELS, type ScoringProvider } from '../provider'
import { parseAiScoreResult } from '../schema'
import { AiError, audioMime, pick, requestJson } from './http'

const BASE = 'https://api.groq.com/openai/v1'
const opts = { service: 'Groq', statusHints: { 404: 'Groq does not know that model — check the model name in Settings' } }

const EXT: Record<string, string> = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'mp4', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' }

/** Groq (free API key from console.groq.com). The key is sent only to api.groq.com as a Bearer token. */
export function groqProvider(s: Settings): ScoringProvider {
  const key = s.groqKey?.trim() ?? ''
  const model = s.groqModel?.trim() || DEFAULT_MODELS.groq

  function auth(): Record<string, string> {
    if (!key) throw new AiError('no Groq API key — check your API key in Settings', 'auth')
    return { Authorization: `Bearer ${key}` }
  }

  return {
    id: 'groq',
    label: 'Groq',
    async transcribe(audio) {
      const h = auth()
      const mime = audioMime(audio)
      const form = new FormData()
      form.append('file', audio, `recording.${EXT[mime] ?? 'webm'}`)
      form.append('model', DEFAULT_MODELS.groqWhisper)
      form.append('language', 'en')
      form.append('response_format', 'json')
      const data = await requestJson(`${BASE}/audio/transcriptions`, { method: 'POST', headers: h, body: form }, opts)
      const text = pick(data, 'text')
      if (typeof text !== 'string') throw new AiError('Groq returned no transcript', 'invalid')
      return { text: text.trim() }
    },
    async scoreText(req) {
      const h = auth()
      const { system, user } = buildPrompt(req)
      const data = await requestJson(
        `${BASE}/chat/completions`,
        {
          method: 'POST',
          headers: { ...h, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          }),
        },
        opts,
      )
      const text = pick(data, 'choices', 0, 'message', 'content')
      if (typeof text !== 'string' || !text) throw new AiError('Groq returned an empty answer', 'invalid')
      return parseAiScoreResult(text, req.criteria)
    },
    async test() {
      await requestJson(`${BASE}/models/${encodeURIComponent(model)}`, { method: 'GET', headers: auth() }, opts)
    },
  }
}
