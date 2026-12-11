import { describe, it, expect } from 'vitest'
import { validateQuestion, validateBank } from './validate'
import { getQuestions, getQuestion, CONTENT_READY } from './index'
import type { Question } from './schema'

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')

const rwfib = (over: Partial<Extract<Question, { type: 'rw-fill-blanks' }>> = {}): Question => ({
  id: 'rw-fill-blanks-99',
  type: 'rw-fill-blanks',
  difficulty: 1,
  passage: `${words(130)} {{0}} and {{1}}`,
  blanks: [
    { options: ['a', 'b', 'c', 'd'], answer: 'a' },
    { options: ['e', 'f', 'g', 'h'], answer: 'f' },
  ],
  ...over,
})

describe('validateQuestion', () => {
  it('accepts a well-formed question', () => {
    expect(validateQuestion(rwfib())).toEqual([])
  })

  it('rejects blank/answer count mismatch', () => {
    const q = rwfib({ passage: `${words(130)} {{0}}` })
    expect(validateQuestion(q).join('|')).toMatch(/blank/i)
  })

  it('rejects answer missing from options', () => {
    const q = rwfib({
      blanks: [
        { options: ['a', 'b', 'c', 'd'], answer: 'zzz' },
        { options: ['e', 'f', 'g', 'h'], answer: 'f' },
      ],
    })
    expect(validateQuestion(q).join('|')).toMatch(/answer/i)
  })

  it('rejects malformed ids and invalid MC answer indices', () => {
    const q: Question = {
      id: 'bad',
      type: 'reading-mc-single',
      difficulty: 2,
      passage: words(120),
      prompt: 'p',
      options: ['a', 'b', 'c', 'd'],
      answers: [7],
    }
    const errs = validateQuestion(q).join('|')
    expect(errs).toMatch(/id/i)
    expect(errs).toMatch(/index/i)
  })

  it('rejects wrong paragraph count in reorder', () => {
    const q: Question = {
      id: 'reorder-paragraphs-99',
      type: 'reorder-paragraphs',
      difficulty: 1,
      paragraphs: [{ id: 'a', text: 'x' }, { id: 'b', text: 'y' }],
    }
    expect(validateQuestion(q).join('|')).toMatch(/paragraph/i)
  })
})

describe('bundled content', () => {
  it('all bundled questions are valid', () => {
    const minimums: Record<string, number> = {
      'rw-fill-blanks': 8,
      'reading-fill-blanks': 8,
      'reading-mc-multiple': 5,
      'reading-mc-single': 5,
      'reorder-paragraphs': 5,
    }
    expect(CONTENT_READY.size).toBeGreaterThan(0)
    for (const type of CONTENT_READY) {
      const qs = getQuestions(type)
      expect(qs.length, type).toBeGreaterThanOrEqual(minimums[type] ?? 0)
      for (const q of qs) expect(validateQuestion(q), q.id).toEqual([])
      expect(validateBank(qs), type).toEqual([])
    }
  })

  it('getQuestion finds by id', () => {
    const q = getQuestions('rw-fill-blanks')[0]
    expect(getQuestion(q.id)).toBe(q)
    expect(getQuestion('nope')).toBeUndefined()
  })
})
