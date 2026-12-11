import type { WritingQuestion } from '../content/schema'
import { QUESTION_TYPES } from '../domain/questionTypes'
import type { Question, ScoreResult } from '../domain/types'
import type { Settings } from '../storage/settings'
import { scoreWritingBasic } from './basicWriting'
import { scoreObjective } from './objective'
import { loadWordList } from './wordlist'

const isWriting = (q: Question): q is WritingQuestion =>
  q.type === 'summarize-written-text' || q.type === 'write-essay' || q.type === 'summarize-spoken-text'

/**
 * Writing scorer. Task 11 routes to the AI provider here when `settings.provider`
 * is not 'none'; until then (and as the fallback) it uses the basic heuristics.
 */
async function scoreWriting(q: WritingQuestion, text: string, settings: Settings): Promise<ScoreResult> {
  void settings
  // If the word list cannot load (e.g. offline chunk failure), score without the spelling penalty.
  const words = await loadWordList().catch(() => undefined)
  return scoreWritingBasic(q, text, words)
}

/**
 * The single scoring entry point for every question view.
 * Exact types are scored locally, writing goes through scoreWriting; speaking arrives in later tasks.
 */
export async function scoreAttempt(q: Question, response: unknown, settings: Settings): Promise<ScoreResult> {
  if (QUESTION_TYPES[q.type].scoring === 'exact') return scoreObjective(q, response)
  if (isWriting(q)) return scoreWriting(q, typeof response === 'string' ? response : '', settings)
  throw new Error(`Scoring for ${q.type} is not available yet`)
}
