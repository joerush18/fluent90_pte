import { DEFAULT_OLLAMA_URL, type Settings } from '../../storage/settings'
import { buildPrompt } from '../prompts'
import { DEFAULT_MODELS, type ScoringProvider } from '../provider'
import { parseAiScoreResult } from '../schema'
import { AiError, pick, requestJson } from './http'

/** A local Ollama server (no key). Runs on the user's own machine. */
export function ollamaProvider(s: Settings): ScoringProvider {
  const model = s.ollamaModel?.trim() || DEFAULT_MODELS.ollama
  const raw = (s.ollamaUrl || DEFAULT_OLLAMA_URL).trim().replace(/\/+$/, '')
  const opts = {
    service: 'Ollama',
    networkHint: `could not reach Ollama at ${raw} — is it running? Start it with OLLAMA_ORIGINS=* ollama serve so the browser may connect`,
    statusHints: { 404: `Ollama does not have model "${model}" — run: ollama pull ${model}` },
  }

  function base(): string {
    let u: URL
    try {
      u = new URL(raw)
    } catch {
      throw new AiError('the Ollama URL in Settings is not valid', 'config')
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new AiError('the Ollama URL must start with http:// or https://', 'config')
    return raw
  }

  return {
    id: 'ollama',
    label: 'Ollama',
    async scoreText(req) {
      const { system, user } = buildPrompt(req)
      const data = await requestJson(
        `${base()}/api/chat`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            stream: false,
            format: 'json',
            options: { temperature: 0.2 },
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          }),
        },
        opts,
      )
      const text = pick(data, 'message', 'content')
      if (typeof text !== 'string' || !text) throw new AiError('Ollama returned an empty answer', 'invalid')
      return parseAiScoreResult(text, req.criteria)
    },
    async test() {
      const data = await requestJson(`${base()}/api/tags`, { method: 'GET' }, opts)
      const models = pick(data, 'models')
      const names = Array.isArray(models) ? models.map((m) => pick(m, 'name')).filter((n) => typeof n === 'string') : []
      const want = model.includes(':') ? model : `${model}:latest`
      if (!names.includes(want) && !names.includes(model))
        throw new AiError(`Ollama is running but model "${model}" is not pulled — run: ollama pull ${model}`, 'config')
    },
  }
}
