import { readingMcSingle } from '../content/reading/readingMcSingle'
import { summarizeSpokenText } from '../content/listening/summarizeSpokenText'
import { readAloud } from '../content/speaking/readAloud'
import { loadSettings } from '../storage/settings'
import { BASIC_NOTICE } from './basicWriting'
import { scoreAttempt } from './scoreAttempt'

describe('scoreAttempt', () => {
  it('scores exact types with scoreObjective', async () => {
    const q = readingMcSingle[0]
    const r = await scoreAttempt(q, q.answers, loadSettings())
    expect(r).toMatchObject({ method: 'exact', total: 1, max: 1 })
  })

  it('scores writing types with the basic scorer and the bundled word list', async () => {
    const q = summarizeSpokenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, loadSettings())
    expect(r).toMatchObject({ method: 'basic', notice: BASIC_NOTICE, max: 12, modelAnswer: q.modelAnswer })
    expect(r.criteria.find((c) => c.key === 'spelling')?.score).toBe(2)
    const typos = await scoreAttempt(q, `${q.modelAnswer} Teh microbes recieve fibre.`, loadSettings())
    expect(typos.criteria.find((c) => c.key === 'spelling')?.score).toBe(0)
  })

  it('falls back to no spelling check if the word list stalls for 5 s', async () => {
    vi.resetModules()
    vi.doMock('./wordlist', () => ({ loadWordList: () => new Promise(() => {}) }))
    vi.useFakeTimers()
    try {
      const { scoreAttempt: fresh } = await import('./scoreAttempt')
      const q = summarizeSpokenText[0]
      const p = fresh(q, `${q.modelAnswer} Teh recieve.`, loadSettings())
      await vi.advanceTimersByTimeAsync(5000)
      const r = await p
      expect(r.criteria.find((c) => c.key === 'spelling')).toMatchObject({ score: 2, feedback: 'Spelling was not checked.' })
    } finally {
      vi.useRealTimers()
      vi.doUnmock('./wordlist')
      vi.resetModules()
    }
  })

  it('treats a non-string writing response as empty', async () => {
    const r = await scoreAttempt(summarizeSpokenText[0], undefined, loadSettings())
    expect(r.total).toBe(0)
  })

  it('scores speaking types with the basic speech scorer', async () => {
    const q = readAloud[0]
    const r = await scoreAttempt(
      q,
      { transcript: q.text, durationSec: 20, speechRecognitionAvailable: true, confidences: [0.95], pauses: 0 },
      loadSettings(),
    )
    expect(r).toMatchObject({ method: 'basic', max: 15, transcript: q.text })
    expect(r.criteria.find((c) => c.key === 'content')?.score).toBe(5)
  })

  it('treats a non-object speaking response as empty', async () => {
    const r = await scoreAttempt(readAloud[0], 'hello', loadSettings())
    expect(r.total).toBe(0)
    expect((await scoreAttempt(readAloud[0], null, loadSettings())).total).toBe(0)
  })
})
