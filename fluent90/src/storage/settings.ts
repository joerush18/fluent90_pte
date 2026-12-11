import type { ProviderId } from '../domain/types'

export type Settings = {
  provider: ProviderId
  geminiKey?: string
  groqKey?: string
  ollamaUrl: string
  ollamaModel?: string
  geminiModel?: string
  groqModel?: string
}

const KEY = 'fluent90.settings'
const defaults = (): Settings => ({ provider: 'none', ollamaUrl: 'http://localhost:11434' })

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaults()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults()
    return { ...defaults(), ...(parsed as Partial<Settings>) }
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
