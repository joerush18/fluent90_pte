import type { Settings } from '../../storage/settings'
import { buildPrompt } from '../prompts'
import { DEFAULT_MODELS, type ScoringProvider } from '../provider'
import { parseAiScoreResult } from '../schema'
import { AiError, pick, requestJson } from './http'

const BASE = 'https://api.anthropic.com/v1'
const opts = { service: 'Anthropic', statusHints: { 404: 'Anthropic does not know that model — check the model name in Settings' } }

/**
 * Anthropic Claude (paid key from console.anthropic.com). The key is sent only to api.anthropic.com,
 * in the x-api-key header. Raw fetch like the other providers: their shared helper keeps keys out of errors.
 */
export function anthropicProvider(s: Settings): ScoringProvider {
  const key = s.anthropicKey?.trim() ?? ''
  const model = s.anthropicModel?.trim() || DEFAULT_MODELS.anthropic

  function headers(): Record<string, string> {
    if (!key) throw new AiError('no Anthropic API key — check your API key in Settings', 'auth')
    return {
      'x-api-key': key,
      'anthropic-version': '2026-10-21',
      // Required for a call straight from a web page, where the student's own key is used.
      'anthropic-dangerous-direct-browser-access': 'true',
    }
  }

  return {
    id: 'anthropic',
    label: 'Anthropic',
    async scoreText(req) {
      const h = headers()
      const { system, user } = buildPrompt(req)
      const data = await requestJson(
        `${BASE}/messages`,
        {
          method: 'POST',
          headers: { ...h, 'Content-Type': 'application/json', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
          body: JSON.stringify({
            model,
            max_tokens: 16000,
            system,
            messages: [{ role: 'user', content: user }],
            // On a safety decline the API re-runs the request on a fallback model it picks.
            fallbacks: 'default',
          }),
        },
        opts,
      )
      if (pick(data, 'stop_reason') === 'refusal') throw new AiError('Claude declined to score this answer', 'invalid')
      const content = pick(data, 'content')
      const text = Array.isArray(content)
        ? content.filter((b) => pick(b, 'type') === 'text').map((b) => pick(b, 'text')).filter((t) => typeof t === 'string').join('')
        : ''
      if (!text) throw new AiError('Anthropic returned an empty answer', 'invalid')
      return parseAiScoreResult(text, req.criteria)
    },
    async test() {
      await requestJson(`${BASE}/models/${encodeURIComponent(model)}`, { method: 'GET', headers: headers() }, opts)
    },
  }
}
