import { describe, it, expect } from 'vitest'
import { QUESTION_TYPES, TIMINGS } from './questionTypes'

const ORDER = [
  'read-aloud', 'repeat-sentence', 'describe-image', 'retell-lecture',
  'answer-short-question', 'summarize-group-discussion', 'respond-to-situation',
  'summarize-written-text', 'write-essay', 'rw-fill-blanks', 'reading-mc-multiple',
  'reorder-paragraphs', 'reading-fill-blanks', 'reading-mc-single',
  'summarize-spoken-text', 'listening-mc-multiple', 'listening-fill-blanks',
  'highlight-correct-summary', 'listening-mc-single', 'select-missing-word',
  'highlight-incorrect-words', 'write-from-dictation',
]

describe('question type registry', () => {
  it('registry has exactly 22 types', () => {
    expect(Object.keys(QUESTION_TYPES).length).toBe(22)
  })
  it('every type has timings and at least one skill', () => {
    for (const id of Object.keys(QUESTION_TYPES) as (keyof typeof QUESTION_TYPES)[]) {
      const t = TIMINGS[id]
      expect(t).toBeDefined()
      expect(t.responseSec !== undefined || t.sectionShared === true).toBe(true)
      expect(Object.keys(QUESTION_TYPES[id].skills).length).toBeGreaterThan(0)
    }
  })
  it('exam order', () => {
    expect(Object.keys(QUESTION_TYPES)).toEqual(ORDER)
  })
})
