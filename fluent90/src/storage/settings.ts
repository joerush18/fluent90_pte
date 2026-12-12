import type { ProviderId } from '../domain/types'

export type Settings = {
  provider: ProviderId
  geminiKey?: string
  groqKey?: string
  ollamaUrl: string
  ollamaModel?: string
  geminiModel?: string
  groqModel?: string
  openaiKey?: string
  openaiModel?: string
  anthropicKey?: string
  anthropicModel?: string
  /** Speak listening recordings with Gemini (needs geminiKey) instead of browser speech. */
  geminiVoice?: boolean
}

const KEY = 'fluent90.settings'
export const PROVIDER_IDS: readonly ProviderId[] = ['none', 'ollama', 'gemini', 'groq', 'openai', 'anthropic']
export const DEFAULT_OLLAMA_URL = 'http://localhost:11434'
const defaults = (): Settings => ({ provider: 'none', ollamaUrl: DEFAULT_OLLAMA_URL })

const OPTIONAL_STRINGS = ['geminiKey', 'groqKey', 'ollamaModel', 'geminiModel', 'groqModel', 'openaiKey', 'openaiModel', 'anthropicKey', 'anthropicModel'] as const

/** Reads settings, keeping only fields of the right type; anything else falls back to the default. */
export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaults()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults()
    const o = parsed as Record<string, unknown>
    const s = defaults()
    if (typeof o.provider === 'string' && (PROVIDER_IDS as readonly string[]).includes(o.provider)) {
      s.provider = o.provider as ProviderId
    }
    if (typeof o.ollamaUrl === 'string' && o.ollamaUrl.trim()) s.ollamaUrl = o.ollamaUrl
    if (typeof o.geminiVoice === 'boolean') s.geminiVoice = o.geminiVoice
    for (const k of OPTIONAL_STRINGS) {
      const v = o[k]
      if (typeof v === 'string') s[k] = v
    }
    return s
  } catch {
    return defaults()
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // storage unavailable; ignore (never log settings: they contain API keys)
  }
}
