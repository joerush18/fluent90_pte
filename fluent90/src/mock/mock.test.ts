import { getQuestion, getQuestions } from '../content'
import { QUESTION_TYPES } from '../domain/questionTypes'
import type { Attempt, QuestionTypeId } from '../domain/types'
import { assembleMock } from './assemble'
import { FULL_BLUEPRINT, blueprintFor } from './blueprint'
import { MISSING_NOTICE, estimateScores, sessionAttempts } from './estimate'

/** Small deterministic PRNG (mulberry32). */
function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const typeOf = (id: string) => getQuestion(id)!.type

describe('blueprint', () => {
  it('has the exam counts and timings', () => {
    const counts = Object.fromEntries(FULL_BLUEPRINT.flatMap((b) => b.items))
    expect(counts).toMatchObject({ 'read-aloud': 6, 'repeat-sentence': 10, 'write-essay': 1, 'rw-fill-blanks': 5, 'write-from-dictation': 3 })
    expect(FULL_BLUEPRINT.flatMap((b) => b.items).reduce((a, [, n]) => a + n, 0)).toBe(34 + 15 + 16)
    expect(blueprintFor('reading').every((b) => b.section === 'reading')).toBe(true)
  })
})

describe('assembleMock', () => {
  it('assembleMock full returns the blueprint counts in exam order', () => {
    const { itemIds, reused } = assembleMock('full', new Set(), seeded(1))
    const expected = FULL_BLUEPRINT.flatMap((b) => b.items.flatMap(([t, n]) => Array<QuestionTypeId>(n).fill(t)))
    expect(itemIds.map(typeOf)).toEqual(expected)
    expect(new Set(itemIds).size).toBe(itemIds.length)
    expect(reused).toBe(0)
    // Same rng → same test; another seed shuffles within types.
    expect(assembleMock('full', new Set(), seeded(1)).itemIds).toEqual(itemIds)
    expect(assembleMock('full', new Set(), seeded(2)).itemIds).not.toEqual(itemIds)
  })

  it('assembleMock prefers unseen and reports reused', () => {
    const rwfib = getQuestions('rw-fill-blanks').map((q) => q.id) // 8 questions, 5 needed
    const unseen = rwfib.slice(0, 2)
    const seen = new Set(rwfib.slice(2))
    const { itemIds, reused } = assembleMock('reading', seen, seeded(3))
    const picked = itemIds.filter((id) => typeOf(id) === 'rw-fill-blanks')
    expect(picked).toHaveLength(5)
    for (const id of unseen) expect(picked).toContain(id)
    expect(reused).toBe(3)
    expect(itemIds.every((id) => QUESTION_TYPES[typeOf(id)].section === 'reading')).toBe(true)
  })
})

function attempt(type: QuestionTypeId, pct: number, criteria: [string, number, number][] = []): Attempt {
  return {
    id: crypto.randomUUID(),
    questionId: `${type}-x`,
    type,
    mode: 'mock',
    response: null,
    result: {
      method: 'basic',
      criteria: criteria.map(([key, score, max]) => ({ key, label: key, score, max })),
      total: pct * 10,
      max: 10,
    },
    provider: 'none',
    createdAt: 0,
  }
}

describe('estimateScores', () => {
  const allTypes = Object.keys(QUESTION_TYPES) as QuestionTypeId[]

  it('estimateScores: all-correct → 90 every skill; all-zero → 10', () => {
    const top = estimateScores(allTypes.map((t) => attempt(t, 1)))
    expect(top.skills).toEqual({ speaking: 90, writing: 90, reading: 90, listening: 90 })
    expect(top.overall).toBe(90)
    const bottom = estimateScores(allTypes.map((t) => attempt(t, 0)))
    expect(bottom.skills).toEqual({ speaking: 10, writing: 10, reading: 10, listening: 10 })
    expect(bottom.overall).toBe(10)
  })

  it('weights items and leaves untested skills out of the overall', () => {
    // Reading sectional: MCS 100% (reading only), RWFIB 0% (reading + writing).
    const r = estimateScores([attempt('reading-mc-single', 1), attempt('rw-fill-blanks', 0)])
    expect(r.skills.reading).toBe(50)
    expect(r.skills.writing).toBe(10)
    expect(r.skills.speaking).toBeNull()
    expect(r.skills.listening).toBeNull()
    expect(r.overall).toBe(30)
  })

  it('averages enabling skills by criterion', () => {
    const r = estimateScores([
      attempt('write-essay', 0.5, [['grammar', 2, 2], ['spelling', 0, 2]]),
      attempt('read-aloud', 0.5, [['fluency', 5, 5], ['pronunciation', 0, 5]]),
      attempt('summarize-written-text', 0.5, [['grammar', 0, 2]]),
    ])
    expect(r.enabling).toEqual({ grammar: 50, spelling: 10, oral_fluency: 90, pronunciation: 10 })
  })
})

describe('sessionAttempts', () => {
  it('a missing attempt counts as 0 in the estimate', () => {
    const ids = getQuestions('reading-mc-single').slice(0, 3).map((q) => q.id)
    const session = { id: 's', kind: 'reading' as const, itemIds: ids, currentIndex: 3, startedAt: 0, sectionDeadlines: {} }
    const full = (qid: string, pending?: true): Attempt => ({
      ...attempt('reading-mc-single', 1),
      questionId: qid,
      mockSessionId: 's',
      ...(pending ? { pending } : {}),
    })
    // Item 3 has only a pending record (never scored): it counts as 0 too.
    const list = sessionAttempts(session, [full(ids[0]), full(ids[1]), full(ids[2], true)])
    expect(list.map((a) => a.questionId)).toEqual(ids)
    expect(list[2].result).toMatchObject({ total: 0, notice: MISSING_NOTICE })
    // (1 + 1 + 0) / 3 → 10 + 80 × 2/3 = 63
    expect(estimateScores(list).skills.reading).toBe(63)
    // Items the test never reached are not counted.
    expect(sessionAttempts({ ...session, currentIndex: 2 }, [full(ids[0])])).toHaveLength(2)
  })
})
