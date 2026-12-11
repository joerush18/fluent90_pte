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

describe('listening rules', () => {
  const lecture = words(150)

  it('WFD sentence must be 8-14 words', () => {
    const mk = (sentence: string): Question => ({
      id: 'write-from-dictation-99',
      type: 'write-from-dictation',
      difficulty: 1,
      audio: { script: sentence },
      sentence,
    })
    expect(validateQuestion(mk(words(10)))).toEqual([])
    expect(validateQuestion(mk(words(7))).join('|')).toMatch(/8-14/)
    expect(validateQuestion(mk(words(15))).join('|')).toMatch(/8-14/)
  })

  it('HIW indices must be inside displayed, and script and displayed word counts must match', () => {
    const script = `${lecture} alpha beta gamma`
    const mk = (displayed: string, incorrectIndices: number[]): Question => ({
      id: 'highlight-incorrect-words-99',
      type: 'highlight-incorrect-words',
      difficulty: 1,
      audio: { script },
      displayed,
      incorrectIndices,
    })
    expect(validateQuestion(mk(`${lecture} alpha delta epsilon`, [151, 152]))).toEqual([])
    expect(validateQuestion(mk(`${lecture} alpha delta epsilon`, [151, 999])).join('|')).toMatch(/outside/)
    expect(validateQuestion(mk(`${lecture} alpha delta`, [151])).join('|')).toMatch(/word count/)
    // An index whose word is identical in the audio is not an incorrect word.
    expect(validateQuestion(mk(`${lecture} alpha delta epsilon`, [150, 151, 152])).join('|')).toMatch(/same/)
    // A changed word missing from incorrectIndices.
    expect(validateQuestion(mk(`${lecture} alpha delta epsilon`, [151])).join('|')).toMatch(/not listed/)
  })

  it('SST lecture must be 200-300 words with at least 3 key points', () => {
    const mk = (n: number, keyPoints: string[]): Question => ({
      id: 'summarize-spoken-text-99',
      type: 'summarize-spoken-text',
      difficulty: 2,
      audio: { script: words(n) },
      keyPoints,
      modelAnswer: words(60),
    })
    expect(validateQuestion(mk(250, ['a', 'b', 'c']))).toEqual([])
    expect(validateQuestion(mk(150, ['a', 'b', 'c'])).join('|')).toMatch(/200-300/)
    expect(validateQuestion(mk(250, ['a', 'b'])).join('|')).toMatch(/key points/)
    expect(validateQuestion({ ...mk(250, ['a', 'b', 'c']), modelAnswer: words(30) } as Question).join('|')).toMatch(/50-70/)
  })

  it('SWT passage 200-300 words, 3-5 key points, one-sentence 25-60 word model answer', () => {
    const mk = (over: Partial<Extract<Question, { type: 'summarize-written-text' }>> = {}): Question => ({
      id: 'summarize-written-text-99',
      type: 'summarize-written-text',
      difficulty: 1,
      passage: words(250),
      keyPoints: ['a', 'b', 'c'],
      modelAnswer: `${words(30)}.`,
      ...over,
    })
    expect(validateQuestion(mk())).toEqual([])
    expect(validateQuestion(mk({ passage: words(150) })).join('|')).toMatch(/200-300/)
    expect(validateQuestion(mk({ keyPoints: ['a', 'b', 'c', 'd', 'e', 'f'] })).join('|')).toMatch(/3-5 key points/)
    expect(validateQuestion(mk({ modelAnswer: `${words(20)}.` })).join('|')).toMatch(/25-60/)
    expect(validateQuestion(mk({ modelAnswer: `${words(15)}. Then ${words(15)}.` })).join('|')).toMatch(/one sentence/)
  })

  it('WE needs a prompt, key points and a 200-300 word model essay', () => {
    const mk = (over: Partial<Extract<Question, { type: 'write-essay' }>> = {}): Question => ({
      id: 'write-essay-99',
      type: 'write-essay',
      difficulty: 1,
      prompt: 'Discuss.',
      keyPoints: ['a', 'b', 'c'],
      modelAnswer: words(250),
      ...over,
    })
    expect(validateQuestion(mk())).toEqual([])
    expect(validateQuestion(mk({ prompt: ' ' })).join('|')).toMatch(/prompt/)
    expect(validateQuestion(mk({ modelAnswer: words(320) })).join('|')).toMatch(/200-300/)
  })

  it('LFIB blank markers must run 0..n-1 and match answers', () => {
    const mk = (transcript: string, answers: string[]): Question => ({
      id: 'listening-fill-blanks-99',
      type: 'listening-fill-blanks',
      difficulty: 1,
      audio: { script: transcript.replace('{{0}}', answers[0] ?? '').replace('{{1}}', answers[1] ?? '') },
      transcript,
      answers,
    })
    expect(validateQuestion(mk(`${lecture} {{0}} and {{1}}`, ['cat', 'dog']))).toEqual([])
    expect(validateQuestion(mk(`${lecture} {{0}} and {{2}}`, ['cat', 'dog'])).join('|')).toMatch(/blank/)
    expect(validateQuestion(mk(`${lecture} {{0}}`, ['cat', 'dog'])).join('|')).toMatch(/blank/)
  })

  it('LFIB transcript with answers filled in must match the audio', () => {
    const q: Question = {
      id: 'listening-fill-blanks-99',
      type: 'listening-fill-blanks',
      difficulty: 1,
      audio: { script: `${lecture} cat and dog` },
      transcript: `${lecture} {{0}} and {{1}}`,
      answers: ['cat', 'bird'],
    }
    expect(validateQuestion(q).join('|')).toMatch(/audio/)
  })

  it('single-answer listening types need the answer in range', () => {
    const q: Question = {
      id: 'select-missing-word-99',
      type: 'select-missing-word',
      difficulty: 1,
      audio: { script: lecture },
      options: ['a', 'b', 'c', 'd'],
      answer: 4,
    }
    expect(validateQuestion(q).join('|')).toMatch(/answer/)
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
      'write-from-dictation': 8,
      'listening-fill-blanks': 8,
      'listening-mc-multiple': 5,
      'listening-mc-single': 5,
      'highlight-correct-summary': 5,
      'select-missing-word': 5,
      'highlight-incorrect-words': 5,
      'summarize-spoken-text': 5,
      'summarize-written-text': 5,
      'write-essay': 5,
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
