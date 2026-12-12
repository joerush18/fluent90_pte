import { QUESTION_TYPES } from '../domain/questionTypes'
import type { Attempt, Skill } from '../domain/types'

export const SKILLS: Skill[] = ['speaking', 'writing', 'reading', 'listening']

/** Enabling skills in report order; scorer criterion keys map onto them. */
export const ENABLING: { key: string; label: string }[] = [
  { key: 'grammar', label: 'Grammar' },
  { key: 'oral_fluency', label: 'Oral fluency' },
  { key: 'pronunciation', label: 'Pronunciation' },
  { key: 'spelling', label: 'Spelling' },
  { key: 'vocabulary', label: 'Vocabulary' },
  { key: 'content', label: 'Content' },
  { key: 'form', label: 'Written discourse (form)' },
]

const CRITERION_TO_ENABLING: Record<string, string> = {
  grammar: 'grammar',
  fluency: 'oral_fluency',
  oral_fluency: 'oral_fluency',
  pronunciation: 'pronunciation',
  spelling: 'spelling',
  vocabulary: 'vocabulary',
  content: 'content',
  form: 'form',
}

const scale = (fraction: number) => Math.round(10 + 80 * Math.min(1, Math.max(0, fraction)))

export type ScoreEstimate = {
  overall: number
  /** null when the test had no items for the skill (sectional tests). */
  skills: Record<Skill, number | null>
  /** 10–90 per enabling skill present in the test. */
  enabling: Record<string, number>
}

/**
 * skill = 10 + 80 × Σ(item % × weight) / Σ(weight), with weights from the question
 * type's skill contributions; overall = mean of the skills the test covered.
 */
export function estimateScores(attempts: Attempt[]): ScoreEstimate {
  const sums = Object.fromEntries(SKILLS.map((s) => [s, { num: 0, den: 0 }])) as Record<Skill, { num: number; den: number }>
  const crit: Record<string, { sum: number; n: number }> = {}

  for (const a of attempts) {
    const pct = a.result.max > 0 ? a.result.total / a.result.max : 0
    for (const [skill, weight] of Object.entries(QUESTION_TYPES[a.type].skills) as [Skill, number][]) {
      sums[skill].num += pct * weight
      sums[skill].den += weight
    }
    for (const c of a.result.criteria) {
      const key = CRITERION_TO_ENABLING[c.key]
      if (!key || c.max <= 0) continue
      const e = (crit[key] ??= { sum: 0, n: 0 })
      e.sum += c.score / c.max
      e.n += 1
    }
  }

  const skills = Object.fromEntries(
    SKILLS.map((s) => [s, sums[s].den > 0 ? scale(sums[s].num / sums[s].den) : null]),
  ) as Record<Skill, number | null>
  const covered = SKILLS.map((s) => skills[s]).filter((v): v is number => v != null)
  const overall = covered.length ? Math.round(covered.reduce((x, y) => x + y, 0) / covered.length) : 10
  const enabling = Object.fromEntries(Object.entries(crit).map(([k, { sum, n }]) => [k, scale(sum / n)]))
  return { overall, skills, enabling }
}
