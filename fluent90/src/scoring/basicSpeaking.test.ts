import type { AnswerShortQuestion, DescribeImage, ReadAloud, RepeatSentence } from '../content/schema'
import { BASIC_NOTICE } from './basicWriting'
import { SPEECH_NOTICE, scoreSpeakingBasic, type SpeakingResponse } from './basicSpeaking'

const RA: ReadAloud = {
  id: 'read-aloud-99',
  type: 'read-aloud',
  difficulty: 1,
  text:
    'Coral reefs cover a tiny fraction of the ocean floor, yet they support roughly a quarter of all marine species. ' +
    'Rising sea temperatures cause corals to expel the algae that feed them, a process known as bleaching, which can leave entire reefs lifeless.',
}

const RS: RepeatSentence = {
  id: 'repeat-sentence-99',
  type: 'repeat-sentence',
  difficulty: 1,
  audio: { script: 'The library will close early on Friday afternoon.' },
  sentence: 'The library will close early on Friday afternoon.',
}

const ASQ: AnswerShortQuestion = {
  id: 'answer-short-question-99',
  type: 'answer-short-question',
  difficulty: 1,
  audio: { script: 'What instrument is used to measure temperature?' },
  acceptedAnswers: ['thermometer'],
}

const DI: DescribeImage = {
  id: 'describe-image-99',
  type: 'describe-image',
  difficulty: 1,
  chart: { kind: 'process', title: 'Making tea', data: { steps: ['Boil water', 'Add leaves', 'Steep', 'Pour'] } },
  keyPoints: ['Water is boiled first.', 'Tea leaves steep in the water.', 'The tea is poured at the end.'],
  modelAnswer: 'x',
}

const wordsOf = (s: string) => s.split(/\s+/).filter(Boolean)

/** A response spoken at about 140 words a minute with clear recognition. */
function said(transcript: string, over: Partial<SpeakingResponse> = {}): SpeakingResponse {
  const n = wordsOf(transcript).length
  return {
    transcript,
    durationSec: (n / 140) * 60,
    speechRecognitionAvailable: true,
    confidences: [0.95, 0.93],
    pauses: 0,
    ...over,
  }
}

const crit = (r: ReturnType<typeof scoreSpeakingBasic>, key: string) => r.criteria.find((c) => c.key === key)!

describe('scoreSpeakingBasic', () => {
  it('RA criteria and maximums: content 5, oral fluency 5, pronunciation 5', () => {
    const r = scoreSpeakingBasic(RA, said(RA.text))
    expect(r.criteria.map((c) => [c.key, c.max])).toEqual([
      ['content', 5],
      ['fluency', 5],
      ['pronunciation', 5],
    ])
    expect(r.max).toBe(15)
    expect(r.method).toBe('basic')
  })

  it('RA transcript identical → content 5', () => {
    const r = scoreSpeakingBasic(RA, said(RA.text))
    expect(crit(r, 'content').score).toBe(5)
    expect(crit(r, 'fluency').score).toBe(5)
    expect(crit(r, 'pronunciation').score).toBe(5)
    expect(r.total).toBe(15)
    expect(r.transcript).toBe(RA.text)
    expect(r.notice).toBe(BASIC_NOTICE)
  })

  it('RA half the words → content ≈2–3', () => {
    const w = wordsOf(RA.text)
    const half = w.filter((_, i) => i % 2 === 0).join(' ')
    const score = crit(scoreSpeakingBasic(RA, said(half)), 'content').score
    expect(score).toBeGreaterThanOrEqual(2)
    expect(score).toBeLessThanOrEqual(3)
  })

  it('RA content uses word order (LCS), case and punctuation ignored', () => {
    const reversed = wordsOf(RA.text).reverse().join(' ')
    expect(crit(scoreSpeakingBasic(RA, said(reversed)), 'content').score).toBeLessThanOrEqual(1)
    const lower = RA.text.toLowerCase().replace(/[.,]/g, '')
    expect(crit(scoreSpeakingBasic(RA, said(lower)), 'content').score).toBe(5)
  })

  it('RS uses content 3', () => {
    const r = scoreSpeakingBasic(RS, said(RS.sentence))
    expect(crit(r, 'content')).toMatchObject({ score: 3, max: 3 })
  })

  it('fluency: slow speech scores lower and each long pause costs 1', () => {
    const slow = scoreSpeakingBasic(RA, said(RA.text, { durationSec: (wordsOf(RA.text).length / 55) * 60 }))
    expect(crit(slow, 'fluency').score).toBeLessThanOrEqual(3)
    const paused = scoreSpeakingBasic(RA, said(RA.text, { pauses: 2 }))
    expect(crit(paused, 'fluency').score).toBe(3)
  })

  it('pronunciation follows the average recognition confidence', () => {
    const low = scoreSpeakingBasic(RA, said(RA.text, { confidences: [0.5, 0.6] }))
    expect(crit(low, 'pronunciation').score).toBeLessThan(5)
    expect(crit(low, 'pronunciation').score).toBeGreaterThan(0)
  })

  it('ASQ accepted answer match → 1, case-insensitive', () => {
    const r = scoreSpeakingBasic(ASQ, said('It is a Thermometer'))
    expect(r.criteria).toEqual([expect.objectContaining({ key: 'vocabulary', score: 1, max: 1 })])
    expect(r.total).toBe(1)
    expect(scoreSpeakingBasic(ASQ, said('a barometer')).total).toBe(0)
    // A word that merely contains the answer does not count.
    expect(scoreSpeakingBasic({ ...ASQ, acceptedAnswers: ['seven', '7'] }, said('seventy')).total).toBe(0)
    expect(scoreSpeakingBasic({ ...ASQ, acceptedAnswers: ['seven', '7'] }, said('7')).total).toBe(1)
  })

  it('ASQ tolerates times like 11:00 and simple plurals', () => {
    const eleven = { ...ASQ, acceptedAnswers: ['eleven', '11'] }
    expect(scoreSpeakingBasic(eleven, said('at 11:00')).total).toBe(1)
    expect(scoreSpeakingBasic(eleven, said('11:30')).total).toBe(0)
    expect(scoreSpeakingBasic(ASQ, said('thermometers')).total).toBe(1)
    expect(scoreSpeakingBasic({ ...ASQ, acceptedAnswers: ['atlas'] }, said('an atlases')).total).toBe(1)
    expect(scoreSpeakingBasic({ ...ASQ, acceptedAnswers: ['heart'] }, said('the heart')).total).toBe(1)
  })

  it('key-point content for DI', () => {
    const r = scoreSpeakingBasic(DI, said('First the water is boiled, then the tea leaves steep, and finally the tea is poured.'))
    expect(crit(r, 'content')).toMatchObject({ score: 5, max: 5 })
    expect(crit(scoreSpeakingBasic(DI, said('I like the colours in this picture very much indeed.')), 'content').score).toBe(0)
  })

  it('an empty answer scores 0', () => {
    expect(scoreSpeakingBasic(RA, said('', { durationSec: 0 })).total).toBe(0)
  })

  it('no speech recognition → notice set and only duration-based scoring', () => {
    const long = scoreSpeakingBasic(RA, { transcript: '', durationSec: 22, speechRecognitionAvailable: false })
    expect(long.notice).toBe(SPEECH_NOTICE)
    expect(crit(long, 'content').score).toBe(0)
    expect(crit(long, 'pronunciation').score).toBe(0)
    expect(crit(long, 'fluency').score).toBeGreaterThan(0)
    expect(long.total).toBe(crit(long, 'fluency').score)

    const short = scoreSpeakingBasic(RA, { transcript: '', durationSec: 2, speechRecognitionAvailable: false })
    expect(short.total).toBe(0)
    expect(short.notice).toBe(SPEECH_NOTICE)
    const nothing = scoreSpeakingBasic(RA, { transcript: '', durationSec: 0, speechRecognitionAvailable: false })
    expect(nothing.total).toBe(0)
  })
})
