import { z } from 'zod'
import type { AiCriterion, AiScoreResult } from './provider'
import { AiError } from './providers/http'

/** The JSON shape every provider is asked to return. */
export const AiScoreResultSchema = z.object({
  criteria: z.array(
    z.object({
      key: z.string(),
      score: z.number(),
      feedback: z.string().optional(),
    }),
  ),
  overallFeedback: z.string().optional(),
  modelAnswer: z.string().optional(),
})

const MAX_FEEDBACK = 800

const tidy = (s: string | undefined, max = MAX_FEEDBACK) => {
  const t = (s ?? '').trim()
  return t ? t.slice(0, max) : undefined
}

/** Strips a ```json fence some models wrap around their answer. */
function unfence(text: string): string {
  const m = /^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/i.exec(text)
  return m ? m[1] : text
}

/**
 * Validates a model's answer against the requested criteria. Every requested key
 * must appear exactly once (extra unknown keys are ignored) and every score must
 * lie in 0..max, otherwise the answer is
 * rejected (the caller retries once, then falls back to basic scoring).
 * Labels and maximums always come from our own definitions, never from the model.
 */
export function parseAiScoreResult(raw: unknown, criteria: AiCriterion[]): AiScoreResult {
  let value = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(unfence(raw))
    } catch {
      throw new AiError('the AI returned invalid JSON', 'invalid')
    }
  }
  const parsed = AiScoreResultSchema.safeParse(value)
  if (!parsed.success) throw new AiError('the AI response did not match the expected format', 'invalid')
  const { data } = parsed
  return {
    criteria: criteria.map((c) => {
      const matches = data.criteria.filter((x) => x.key === c.key)
      if (matches.length === 0) throw new AiError(`the AI response is missing "${c.key}"`, 'invalid')
      if (matches.length > 1) throw new AiError(`the AI response repeats "${c.key}"`, 'invalid')
      const got = matches[0]
      if (!Number.isFinite(got.score) || got.score < 0 || got.score > c.max)
        throw new AiError(`the AI gave a score out of range for "${c.key}"`, 'invalid')
      return { key: c.key, label: c.label, score: Math.round(got.score), max: c.max, feedback: tidy(got.feedback) }
    }),
    overallFeedback: tidy(data.overallFeedback) ?? '',
    modelAnswer: tidy(data.modelAnswer, 4000),
  }
}
