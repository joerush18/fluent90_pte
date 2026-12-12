import type { ProviderId } from '../domain/types'

export type VoiceChoice = 'browser' | 'gemini' | 'openai' | 'groq'
export const VOICE_CHOICES: readonly VoiceChoice[] = ['browser', 'gemini', 'openai', 'groq']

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
  /** Who reads listening recordings: the browser, or an AI voice using that provider's key. */
  voice?: VoiceChoice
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
    if (typeof o.voice === 'string' && (VOICE_CHOICES as readonly string[]).includes(o.voice)) s.voice = o.voice as VoiceChoice
    else if (o.geminiVoice === true) s.voice = 'gemini' // the earlier on/off Gemini switch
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
