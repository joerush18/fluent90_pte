import { answerReview } from './answerReview'
import type { Question } from '../../domain/types'

const lfib = {
  id: 'x',
  type: 'listening-fill-blanks',
  answers: ["don't", 'word'],
} as unknown as Question

describe('answerReview', () => {
  it('LFIB marks curly quotes and edge punctuation correct, like the scorer', () => {
    const rows = answerReview(lfib, ['don’t', 'word.'])
    expect(rows.map((r) => r.ok)).toEqual([true, true])
  })
  it('LFIB still marks a wrong or empty blank wrong', () => {
    expect(answerReview(lfib, ['dont', '']).map((r) => r.ok)).toEqual([false, false])
  })
})
