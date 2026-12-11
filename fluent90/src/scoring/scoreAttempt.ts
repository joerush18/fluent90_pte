import { QUESTION_TYPES } from '../domain/questionTypes'
import type { Question, ScoreResult } from '../domain/types'
import type { Settings } from '../storage/settings'
import { scoreObjective } from './objective'

/**
 * The single scoring entry point for every question view.
 * Exact types are scored locally; writing and speaking scorers arrive in later tasks.
 */
export async function scoreAttempt(q: Question, response: unknown, settings: Settings): Promise<ScoreResult> {
  void settings // used once AI providers exist (Task 11)
  if (QUESTION_TYPES[q.type].scoring === 'exact') return scoreObjective(q, response)
  throw new Error(`Scoring for ${q.type} is not available yet`)
}
