import { describe, it, expect } from 'vitest'
import { scoreObjective } from './objective'
import { normalizeWord, tokenize } from './normalize'
import type { Question } from '../domain/types'

const audio = { script: 'x' }
const base = { id: 'q', difficulty: 1 } as const

const mcm = { ...base, type: 'reading-mc-multiple', passage: 'p', prompt: 'q', options: ['a', 'b', 'c', 'd', 'e'], answers: [0, 1, 2] } as Question
const mcs = { ...base, type: 'reading-mc-single', passage: 'p', prompt: 'q', options: ['a', 'b'], answers: [1] } as Question
const ro = { ...base, type: 'reorder-paragraphs', paragraphs: ['A', 'C', 'B', 'D'].map((id) => ({ id, text: id })) } as Question
const rfib = { ...base, type: 'reading-fill-blanks', passage: '{{0}} {{1}}', bank: [], answers: ['Rapid', 'slow'] } as Question
const rwfib = { ...base, type: 'rw-fill-blanks', passage: '{{0}}', blanks: [{ options: ['a', 'b'], answer: 'Rapid' }] } as Question
const lmcm = { ...base, type: 'listening-mc-multiple', audio, prompt: 'q', options: ['a', 'b', 'c'], answers: [0, 2] } as Question
const lmcs = { ...base, type: 'listening-mc-single', audio, prompt: 'q', options: ['a', 'b'], answers: [0] } as Question
const lfib = { ...base, type: 'listening-fill-blanks', audio, transcript: 'a {{0}} b {{1}}', answers: ['cat', 'dog'] } as Question
const hcs = { ...base, type: 'highlight-correct-summary', audio, options: ['a', 'b', 'c'], answer: 1 } as Question
const smw = { ...base, type: 'select-missing-word', audio, options: ['a', 'b', 'c'], answer: 2 } as Question
const hiw = { ...base, type: 'highlight-incorrect-words', audio, displayed: 'one two three four five six', incorrectIndices: [0, 2, 4] } as Question
const wfd = { ...base, type: 'write-from-dictation', audio, sentence: 'the students must submit the essay' } as Question

const all = [mcm, mcs, ro, rfib, rwfib, lmcm, lmcs, lfib, hcs, smw, hiw, wfd]

describe('normalize', () => {
  it('normalizeWord lowercases, trims and strips edge punctuation', () => {
    expect(normalizeWord('  Rapid. ')).toBe('rapid')
    expect(normalizeWord('"Hello,"')).toBe('hello')
  })
  it('tokenize splits on whitespace', () => {
    expect(tokenize('  a  b\nc ')).toEqual(['a', 'b', 'c'])
    expect(tokenize('')).toEqual([])
  })
})

describe('scoreObjective', () => {
  it('mc multiple: 2 right 1 wrong → 1', () => {
    const r = scoreObjective(mcm, [0, 1, 4])
    expect(r.total).toBe(1)
    expect(r.max).toBe(3)
    expect(r.method).toBe('exact')
    expect(r.criteria[0]).toMatchObject({ key: 'correct', label: 'Correct answers', score: 1, max: 3 })
  })
  it('mc multiple: 0 right 2 wrong → 0', () => {
    expect(scoreObjective(mcm, [3, 4]).total).toBe(0)
  })
  it('mc multiple ignores duplicate indices', () => {
    expect(scoreObjective(mcm, [0, 0, 0]).total).toBe(1)
  })
  it('single: 1 or 0', () => {
    expect(scoreObjective(mcs, [1]).total).toBe(1)
    expect(scoreObjective(mcs, [0]).total).toBe(0)
    expect(scoreObjective(mcs, [0, 1]).total).toBe(0)
    expect(scoreObjective(hcs, 1).total).toBe(1)
    expect(scoreObjective(hcs, [1]).total).toBe(1)
    expect(scoreObjective(smw, 0).total).toBe(0)
    expect(scoreObjective(smw, [2]).total).toBe(1)
    expect(scoreObjective(lmcs, [0]).max).toBe(1)
  })
  it('reorder adjacent pairs', () => {
    expect(scoreObjective(ro, ['A', 'C', 'D', 'B']).total).toBe(1)
    expect(scoreObjective(ro, ['A', 'C', 'B', 'D']).total).toBe(3)
    expect(scoreObjective(ro, ['A', 'B', 'C', 'D']).total).toBe(0)
    expect(scoreObjective(ro, ['A', 'C', 'B', 'D']).max).toBe(3)
  })
  it('reorder: duplicate ids count each pair once', () => {
    expect(scoreObjective(ro, ['A', 'C', 'A', 'C', 'A', 'C']).total).toBe(1)
  })
  it('reorder: unknown ids are ignored', () => {
    expect(scoreObjective(ro, ['A', 'X', 'C', 'B', 'D']).total).toBe(2)
  })
  it('fill blanks ignores case and trailing punctuation', () => {
    expect(scoreObjective(rfib, [' rapid. ', 'x']).total).toBe(1)
    expect(scoreObjective(rwfib, [' rapid. ']).total).toBe(1)
    expect(scoreObjective(lfib, ['CAT', 'dog!']).total).toBe(2)
    expect(scoreObjective(lfib, ['CAT']).max).toBe(2)
  })
  it('hiw: 3 correct 1 wrong → 2', () => {
    expect(scoreObjective(hiw, [0, 2, 4, 5]).total).toBe(2)
    expect(scoreObjective(hiw, [1, 3]).total).toBe(0)
    expect(scoreObjective(hiw, [0, 0, 2]).total).toBe(2)
  })
  it('wfd: reordered with extra word → 6/6', () => {
    const r = scoreObjective(wfd, 'Students must submit essay the the')
    expect(r.total).toBe(5 + 1)
    expect(r.max).toBe(6)
  })
  it('wfd extra and missing words → 2/6', () => {
    expect(scoreObjective(wfd, 'students submit essays').total).toBe(2)
  })
  it('empty, whitespace or malformed responses → 0 without throwing', () => {
    for (const q of all) {
      for (const resp of [undefined, null, '', '   ', [], {}, 42, [null, undefined], ['  ']]) {
        const r = scoreObjective(q, resp)
        expect(r.total).toBe(0)
        expect(r.max).toBeGreaterThan(0)
        expect(r.method).toBe('exact')
      }
    }
  })
  it('throws for non-exact types', () => {
    const q = { ...base, type: 'write-essay' } as unknown as Question
    expect(() => scoreObjective(q, 'x')).toThrow('not an exact type: write-essay')
  })
})

describe('scoring robustness', () => {
  const dont = { ...base, type: 'reading-fill-blanks', passage: '{{0}}', bank: [], answers: ["don't"] } as Question
  const wfdQuote = { ...base, type: 'write-from-dictation', audio, sentence: "Students don't need a well-known \"guide\"" } as Question

  it('curly apostrophes and quotes match straight ones', () => {
    expect(normalizeWord('don’t')).toBe("don't")
    expect(scoreObjective(dont, ['don’t']).total).toBe(1)
    expect(scoreObjective(wfdQuote, 'students don’t need a well-known “guide”').total).toBe(6)
  })
  it('keeps hyphenated words whole', () => {
    expect(normalizeWord('Well-known,')).toBe('well-known')
    expect(scoreObjective(wfdQuote, "students don't need a well known guide").total).toBe(5)
  })
  it('collapses internal whitespace in blanks', () => {
    const two = { ...base, type: 'reading-fill-blanks', passage: '{{0}}', bank: [], answers: ['ice cream'] } as Question
    expect(scoreObjective(two, ['  ice \t  cream ']).total).toBe(1)
  })
  it('out-of-range MC index: never correct, counts as a wrong pick, never below 0', () => {
    expect(scoreObjective(mcs, [99]).total).toBe(0)
    expect(scoreObjective(mcs, -1).total).toBe(0)
    expect(scoreObjective(mcm, [0, 1, 99]).total).toBe(1)
    expect(scoreObjective(mcm, [99, 100]).total).toBe(0)
  })
  it('non-string WFD response scores 0 without throwing', () => {
    for (const r of [42, null, undefined, ['the', 'students'], { text: 'the' }]) {
      const out = scoreObjective(wfd, r)
      expect(out.total).toBe(0)
      expect(out.max).toBe(6)
    }
  })
})
