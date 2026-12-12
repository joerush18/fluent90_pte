import type { Attempt, QuestionTypeId, Skill } from '../domain/types'
import { estimateScores, SKILLS } from '../mock/estimate'

/** Days of attempts the dashboard's estimate and each trend point look back over. */
export const ESTIMATE_WINDOW_DAYS = 30


/** Local calendar date as YYYY-MM-DD. */
export function localDateKey(t: number): string {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function startOfLocalDay(t: number): number {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Local midnight `n` calendar days before the day containing `t` (DST-safe). */
function daysBefore(t: number, n: number): number {
  const d = new Date(startOfLocalDay(t))
  d.setDate(d.getDate() - n)
  return d.getTime()
}

/**
 * Consecutive local days with at least one attempt, ending today, or yesterday if
 * nothing has been done yet today (so the streak survives until the day is over).
 */
export function streakDays(attempts: Attempt[], now: number): number {
  const days = new Set(attempts.map((a) => localDateKey(a.createdAt)))
  let offset = days.has(localDateKey(now)) ? 0 : 1
  let count = 0
  while (days.has(localDateKey(daysBefore(now, offset)))) {
    count += 1
    offset += 1
  }
  return count
}

const pctOf = (a: Attempt) => a.result.total / a.result.max

/** The `n` types with the lowest average score, ignoring types with fewer than 2 scored attempts. */
export function weakestTypes(attempts: Attempt[], n: number): { type: QuestionTypeId; avgPct: number; count: number }[] {
  const by = new Map<QuestionTypeId, { sum: number; count: number }>()
  for (const a of attempts) {
    if (a.auto || !(a.result.max > 0)) continue
    const e = by.get(a.type) ?? { sum: 0, count: 0 }
    e.sum += pctOf(a)
    e.count += 1
    by.set(a.type, e)
  }
  return [...by.entries()]
    .filter(([, e]) => e.count >= 2)
    .map(([type, e]) => ({ type, avgPct: Math.round((e.sum / e.count) * 100), count: e.count }))
    .sort((x, y) => x.avgPct - y.avgPct || x.type.localeCompare(y.type))
    .slice(0, n)
}

/** Attempts made in the `days` local days ending with today. */
export function attemptsWithin(attempts: Attempt[], days: number, now: number): Attempt[] {
  const from = daysBefore(now, days - 1)
  return attempts.filter((a) => a.createdAt >= from && a.createdAt <= now)
}

export type TrendPoint = { date: string; skills: Record<Skill, number | null> }

/**
 * One point per local day for the last `days` days, oldest first. Each point is the
 * `estimateScores` skill estimate over the 30 days ending that day; a skill with no
 * attempts in that window is null (a gap in the chart).
 */
export function skillTrend(attempts: Attempt[], days: number, now: number = Date.now()): TrendPoint[] {
  const out: TrendPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const dayStart = daysBefore(now, i)
    const dayEnd = daysBefore(now, i - 1) - 1
    const from = daysBefore(dayStart, ESTIMATE_WINDOW_DAYS - 1)
    const inWindow = attempts.filter((a) => !a.auto && a.createdAt >= from && a.createdAt <= dayEnd)
    const skills = inWindow.length
      ? estimateScores(inWindow).skills
      : (Object.fromEntries(SKILLS.map((s) => [s, null])) as Record<Skill, null>)
    out.push({ date: localDateKey(dayStart), skills })
  }
  return out
}

/** The newest `n` attempts, newest first. */
export function recentAttempts(attempts: Attempt[], n: number): Attempt[] {
  return [...attempts].sort((x, y) => y.createdAt - x.createdAt).slice(0, n)
}

