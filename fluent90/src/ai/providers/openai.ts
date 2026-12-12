import type { Settings } from '../../storage/settings'
import { buildPrompt } from '../prompts'
import { DEFAULT_MODELS, type ScoringProvider } from '../provider'
import { parseAiScoreResult } from '../schema'
import { AiError, audioMime, pick, requestJson } from './http'

const BASE = 'https://api.openai.com/v1'
const opts = { service: 'OpenAI', statusHints: { 404: 'OpenAI does not know that model — check the model name in Settings' } }

const EXT: Record<string, string> = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'mp4', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' }

/** OpenAI (paid key from platform.openai.com). The key is sent only to api.openai.com as a Bearer token. */
export function openaiProvider(s: Settings): ScoringProvider {
  const key = s.openaiKey?.trim() ?? ''
  const model = s.openaiModel?.trim() || DEFAULT_MODELS.openai

  function auth(): Record<string, string> {
    if (!key) throw new AiError('no OpenAI API key — check your API key in Settings', 'auth')
    return { Authorization: `Bearer ${key}` }
  }

  return {
    id: 'openai',
    label: 'OpenAI',
    async transcribe(audio) {
      const h = auth()
      const mime = audioMime(audio)
      const form = new FormData()
      form.append('file', audio, `recording.${EXT[mime] ?? 'webm'}`)
      form.append('model', DEFAULT_MODELS.openaiTranscribe)
      form.append('language', 'en')
      const data = await requestJson(`${BASE}/audio/transcriptions`, { method: 'POST', headers: h, body: form }, opts)
      const text = pick(data, 'text')
      if (typeof text !== 'string') throw new AiError('OpenAI returned no transcript', 'invalid')
      return { text: text.trim() }
    },
    async scoreText(req) {
      const h = auth()
      const { system, user } = buildPrompt(req)
      // No response_format: the prompt asks for JSON only, and parseAiScoreResult strips a ```json fence.
      const data = await requestJson(
        `${BASE}/chat/completions`,
        {
          method: 'POST',
          headers: { ...h, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          }),
        },
        opts,
      )
      const text = pick(data, 'choices', 0, 'message', 'content')
      if (typeof text !== 'string' || !text) throw new AiError('OpenAI returned an empty answer', 'invalid')
      return parseAiScoreResult(text, req.criteria)
    },
    async test() {
      await requestJson(`${BASE}/models/${encodeURIComponent(model)}`, { method: 'GET', headers: auth() }, opts)
    },
  }
}
