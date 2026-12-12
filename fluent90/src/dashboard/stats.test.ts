import type { Attempt, QuestionTypeId } from '../domain/types'
import { recentAttempts, skillTrend, streakDays, weakestTypes } from './stats'

const DAY = 24 * 60 * 60 * 1000
// Local noon, so day arithmetic never crosses midnight whatever the time zone.
const NOW = new Date(2026, 11, 12, 12, 0, 0).getTime()

let n = 0
function att(type: QuestionTypeId, pct: number, createdAt: number, extra: Partial<Attempt> = {}): Attempt {
  n += 1
  return {
    id: `a${n}`,
    questionId: `${type}-1`,
    type,
    mode: 'practice',
    response: null,
    result: { method: 'exact', criteria: [], total: pct, max: 100 },
    provider: 'none',
    createdAt,
    ...extra,
  }
}

describe('streakDays', () => {
  it('streak counts today+yesterday = 2, gap breaks', () => {
    const list = [att('read-aloud', 50, NOW), att('read-aloud', 50, NOW - DAY), att('read-aloud', 50, NOW - 3 * DAY)]
    expect(streakDays(list, NOW)).toBe(2)
  })

  it('counts a streak that ended yesterday, and several attempts on one day once', () => {
    const list = [att('write-essay', 10, NOW - DAY), att('write-essay', 10, NOW - DAY - 1000), att('write-essay', 10, NOW - 2 * DAY)]
    expect(streakDays(list, NOW)).toBe(2)
  })

  it('is 0 with no attempts or when the last one was two days ago', () => {
    expect(streakDays([], NOW)).toBe(0)
    expect(streakDays([att('read-aloud', 1, NOW - 2 * DAY)], NOW)).toBe(0)
  })

  it('uses local calendar days, not 24-hour windows', () => {
    const lateYesterday = new Date(2026, 11, 11, 23, 59).getTime()
    const earlyToday = new Date(2026, 11, 12, 0, 1).getTime()
    expect(streakDays([att('read-aloud', 1, lateYesterday), att('read-aloud', 1, earlyToday)], earlyToday + 60_000)).toBe(2)
  })
})

describe('weakestTypes', () => {
  it('weakestTypes ignores types with <2 attempts and sorts ascending', () => {
    const list = [
      att('read-aloud', 80, NOW),
      att('read-aloud', 60, NOW),
      att('write-essay', 20, NOW),
      att('write-essay', 40, NOW),
      att('reorder-paragraphs', 50, NOW),
      att('reorder-paragraphs', 50, NOW),
      att('repeat-sentence', 0, NOW), // only one attempt: ignored
    ]
    expect(weakestTypes(list, 5)).toEqual([
      { type: 'write-essay', avgPct: 30, count: 2 },
      { type: 'reorder-paragraphs', avgPct: 50, count: 2 },
      { type: 'read-aloud', avgPct: 70, count: 2 },
    ])
  })

  it('returns at most n and skips zero-max results', () => {
    const list = [
      att('read-aloud', 10, NOW),
      att('read-aloud', 10, NOW),
      att('write-essay', 20, NOW),
      att('write-essay', 20, NOW),
      att('write-essay', 0, NOW, { result: { method: 'basic', criteria: [], total: 0, max: 0 } }),
    ]
    const out = weakestTypes(list, 1)
    expect(out).toEqual([{ type: 'read-aloud', avgPct: 10, count: 2 }])
    expect(weakestTypes(list, 5)[1]).toEqual({ type: 'write-essay', avgPct: 20, count: 2 })
  })
})

describe('skillTrend', () => {
  it('returns one point per day, oldest first, with a running 30-day estimate', () => {
    const list = [att('reading-mc-single', 100, NOW), att('reading-mc-single', 0, NOW - 2 * DAY)]
    const trend = skillTrend(list, 3, NOW)
    expect(trend.map((p) => p.date)).toEqual(['2026-12-10', '2026-12-11', '2026-12-12'])
    expect(trend[0].skills.reading).toBe(10)
    expect(trend[1].skills.reading).toBe(10)
    expect(trend[2].skills.reading).toBe(50)
    expect(trend[2].skills.speaking).toBeNull()
  })

  it('gives null skills on days before any attempt', () => {
    const trend = skillTrend([att('read-aloud', 50, NOW)], 2, NOW)
    expect(trend[0].skills).toEqual({ speaking: null, writing: null, reading: null, listening: null })
    expect(trend[1].skills.speaking).toBe(50)
  })
})

describe('recentAttempts', () => {
  it('keeps the newest n, newest first', () => {
    const list = [att('read-aloud', 1, NOW - 5), att('read-aloud', 1, NOW), att('read-aloud', 1, NOW - 10)]
    expect(recentAttempts(list, 2).map((a) => a.createdAt)).toEqual([NOW, NOW - 5])
  })
})

describe('auto-recorded attempts', () => {
  it('weakestTypes ignores attempts a mock recorded empty', () => {
    const list = [
      att('read-aloud', 80, NOW),
      att('read-aloud', 60, NOW),
      att('read-aloud', 0, NOW, { auto: true }),
      att('read-aloud', 0, NOW, { auto: true }),
    ]
    expect(weakestTypes(list, 5)).toEqual([{ type: 'read-aloud', avgPct: 70, count: 2 }])
  })

  it('skillTrend ignores them too', () => {
    const list = [att('read-aloud', 100, NOW), att('read-aloud', 0, NOW, { auto: true })]
    expect(skillTrend(list, 1, NOW)[0].skills.speaking).toBe(skillTrend([list[0]], 1, NOW)[0].skills.speaking)
  })
})
