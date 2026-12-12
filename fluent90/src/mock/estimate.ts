import { getQuestion } from '../content'
import { QUESTION_TYPES } from '../domain/questionTypes'
import type { Attempt, Skill } from '../domain/types'
import type { MockSession } from '../storage/mockSessions'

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

export const MISSING_NOTICE = 'No scored answer was saved for this question, so it counts as 0.'

/**
 * The attempts a session's report is built from, in test order: the latest scored attempt
 * per question, and a 0 for every question the test got past (before `currentIndex`) that
 * has none, so a lost answer lowers the estimate instead of silently dropping out of it.
 */
export function sessionAttempts(session: MockSession, attempts: Attempt[]): Attempt[] {
  const byQ = new Map<string, Attempt>()
  for (const a of attempts) {
    if (a.mockSessionId !== session.id || a.pending) continue
    const prev = byQ.get(a.questionId)
    if (!prev || a.createdAt >= prev.createdAt) byQ.set(a.questionId, a)
  }
  const answered = session.itemIds.slice(0, Math.min(session.currentIndex, session.itemIds.length))
  const out: Attempt[] = []
  for (const qid of answered) {
    const found = byQ.get(qid)
    const q = getQuestion(qid)
    if (found) out.push(found)
    else if (q)
      out.push({
        id: `missing:${session.id}:${qid}`,
        questionId: qid,
        type: q.type,
        mode: 'mock',
        mockSessionId: session.id,
        response: null,
        result: { method: 'basic', criteria: [], total: 0, max: 1, notice: MISSING_NOTICE },
        provider: 'none',
        createdAt: 0,
      })
  }
  return out
}
