import type { Settings } from '../../storage/settings'
import { buildPrompt } from '../prompts'
import { DEFAULT_MODELS, type AiScoreRequest, type ScoringProvider } from '../provider'
import { parseAiScoreResult } from '../schema'
import { AiError, audioMime, blobToBase64, pick, requestJson } from './http'

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/'
const opts = { service: 'Gemini', statusHints: { 404: 'Gemini does not know that model — check the model name in Settings' } }

/**
 * Google Gemini (free tier from Google AI Studio). The key is sent only to
 * generativelanguage.googleapis.com, in the x-goog-api-key header (not the URL).
 */
export function geminiProvider(s: Settings): ScoringProvider {
  const key = s.geminiKey?.trim() ?? ''
  const model = s.geminiModel?.trim() || DEFAULT_MODELS.gemini
  const url = `${BASE}${encodeURIComponent(model)}`

  function headers(): Record<string, string> {
    if (!key) throw new AiError('no Gemini API key — check your API key in Settings', 'auth')
    return { 'Content-Type': 'application/json', 'x-goog-api-key': key }
  }

  async function generate(req: AiScoreRequest, audio?: Blob) {
    const h = headers()
    const { system, user } = buildPrompt(req, { audio: !!audio })
    const parts: unknown[] = [{ text: user }]
    if (audio) parts.push({ inline_data: { mime_type: audioMime(audio), data: await blobToBase64(audio) } })
    const data = await requestJson(
      `${url}:generateContent`,
      {
        method: 'POST',
        headers: h,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      },
      opts,
    )
    const out = pick(data, 'candidates', 0, 'content', 'parts')
    const text = Array.isArray(out) ? out.map((p) => pick(p, 'text')).filter((t) => typeof t === 'string').join('') : ''
    if (!text) throw new AiError('Gemini returned an empty answer', 'invalid')
    return parseAiScoreResult(text, req.criteria)
  }

  return {
    id: 'gemini',
    label: 'Gemini',
    scoreText: (req) => generate(req),
    scoreAudio: ({ audio, ...req }) => generate(req, audio),
    async test() {
      await requestJson(url, { method: 'GET', headers: headers() }, opts)
    },
  }
}
