import { readingMcSingle } from '../content/reading/readingMcSingle'
import type { Question } from '../domain/types'
import { loadSettings } from '../storage/settings'
import { scoreAttempt } from './scoreAttempt'

describe('scoreAttempt', () => {
  it('scores exact types with scoreObjective', async () => {
    const q = readingMcSingle[0]
    const r = await scoreAttempt(q, q.answers, loadSettings())
    expect(r).toMatchObject({ method: 'exact', total: 1, max: 1 })
  })

  it('rejects types without a scorer yet', async () => {
    const q = { id: 'x', type: 'write-essay', difficulty: 1 } as unknown as Question
    await expect(scoreAttempt(q, 'text', loadSettings())).rejects.toThrow(
      'Scoring for write-essay is not available yet',
    )
  })
})
