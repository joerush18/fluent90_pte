import type { CriterionScore, ProviderId, QuestionTypeId } from '../domain/types'
import type { Settings } from '../storage/settings'
import { geminiProvider } from './providers/gemini'
import { anthropicProvider } from './providers/anthropic'
import { groqProvider } from './providers/groq'
import { noneProvider } from './providers/none'
import { ollamaProvider } from './providers/ollama'
import { openaiProvider } from './providers/openai'

export { AI_TIMEOUT_MS, AiError } from './providers/http'

export type AiCriterion = { key: string; label: string; max: number; rubric: string }

export type AiScoreRequest = {
  typeId: QuestionTypeId
  /** The task as the candidate saw or heard it (passage, essay question, lecture script…). */
  prompt: string
  /** The candidate's answer: the written text or the speech transcript. */
  response: string
  criteria: AiCriterion[]
  keyPoints?: string[]
}

export type AiScoreResult = { criteria: CriterionScore[]; overallFeedback: string; modelAnswer?: string }

export type ScoringProvider = {
  id: ProviderId
  label: string
  transcribe?(audio: Blob): Promise<{ text: string }>
  scoreText(req: AiScoreRequest): Promise<AiScoreResult>
  scoreAudio?(req: AiScoreRequest & { audio: Blob }): Promise<AiScoreResult>
  /** Resolves if the provider is reachable and the key/model work; rejects with a readable AiError otherwise. */
  test(): Promise<void>
}

/**
 * Default models (each can be changed in Settings).
 * Checked 2026-12-12:
 * - gemini: https://aistudio.google.com/docs/models and https://aistudio.google.com/docs/pricing —
 *   gemini-3.8-flash is the current stable Flash model, free tier, accepts text/image/video/audio input.
 * - groq: https://console.groq.com/docs/models — llama-3.3-70b-versatile is a production chat model
 *   (supports JSON mode); whisper-large-v3-turbo is a production speech-to-text model.
 * - openai: https://developers.openai.com/api/docs/models — gpt-6-luna is the low-cost model; gpt-transcribe is
 *   the recommended speech-to-text model (https://developers.openai.com/api/docs/guides/speech-to-text).
 * - anthropic: claude-opus-5-5 is Anthropic's current default model.
 * - ollama: https://ollama.com/library/llama3.1 — llama3.1:8b (4.9 GB, 8B instruct).
 */
export const DEFAULT_MODELS = {
  gemini: 'gemini-3.8-flash',
  groq: 'llama-3.3-70b-versatile',
  groqWhisper: 'whisper-large-v3-turbo',
  ollama: 'llama3.1:8b',
  openai: 'gpt-6-luna',
  openaiTranscribe: 'gpt-transcribe',
  anthropic: 'claude-opus-5-5',
} as const

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  none: 'None (basic scoring)',
  ollama: 'Ollama',
  gemini: 'Gemini',
  groq: 'Groq',
  openai: 'OpenAI',
  anthropic: 'Anthropic (Claude)',
}

export function getProvider(settings: Settings): ScoringProvider {
  switch (settings.provider) {
    case 'gemini':
      return geminiProvider(settings)
    case 'groq':
      return groqProvider(settings)
    case 'openai':
      return openaiProvider(settings)
    case 'anthropic':
      return anthropicProvider(settings)
    case 'ollama':
      return ollamaProvider(settings)
    default:
      return noneProvider
  }
}
