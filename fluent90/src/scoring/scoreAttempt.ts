import type { SpeakingQuestion, WritingQuestion } from '../content/schema'
import { QUESTION_TYPES } from '../domain/questionTypes'
import type { Question, ScoreResult } from '../domain/types'
import type { Settings } from '../storage/settings'
import { scoreSpeakingBasic, toSpeakingResponse, type SpeakingResponse } from './basicSpeaking'
import { scoreWritingBasic } from './basicWriting'
import { scoreObjective } from './objective'
import { loadWordList } from './wordlist'

const WORDLIST_TIMEOUT_MS = 5000

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | undefined> {
  let id: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<undefined>((resolve) => {
    id = setTimeout(() => resolve(undefined), ms)
  })
  return Promise.race([p, timeout]).finally(() => clearTimeout(id))
}

const isWriting = (q: Question): q is WritingQuestion =>
  q.type === 'summarize-written-text' || q.type === 'write-essay' || q.type === 'summarize-spoken-text'

/**
 * Writing scorer. Task 11 routes to the AI provider here when `settings.provider`
 * is not 'none'; until then (and as the fallback) it uses the basic heuristics.
 */
async function scoreWriting(q: WritingQuestion, text: string, settings: Settings): Promise<ScoreResult> {
  void settings
  // If the word list fails or stalls (offline, slow chunk fetch), score without the spelling penalty.
  const words = await withTimeout(loadWordList(), WORDLIST_TIMEOUT_MS).catch(() => undefined)
  return scoreWritingBasic(q, text, words)
}

const isSpeaking = (q: Question): q is SpeakingQuestion => QUESTION_TYPES[q.type].scoring === 'speaking'

/**
 * Speaking scorer. Task 11 routes to the AI provider here when `settings.provider`
 * is not 'none'; until then (and as the fallback) it uses the basic heuristics.
 */
async function scoreSpeaking(q: SpeakingQuestion, input: SpeakingResponse, settings: Settings): Promise<ScoreResult> {
  void settings
  return scoreSpeakingBasic(q, input)
}

/**
 * The single scoring entry point for every question view.
 * Exact types are scored locally, writing goes through scoreWriting and speaking through scoreSpeaking.
 */
export async function scoreAttempt(q: Question, response: unknown, settings: Settings): Promise<ScoreResult> {
  if (QUESTION_TYPES[q.type].scoring === 'exact') return scoreObjective(q, response)
  if (isWriting(q)) return scoreWriting(q, typeof response === 'string' ? response : '', settings)
  if (isSpeaking(q)) return scoreSpeaking(q, toSpeakingResponse(response), settings)
  throw new Error(`Scoring for ${q.type} is not available yet`)
}
