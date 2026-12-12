import type { SpeakingQuestion } from '../content/schema'
import type { CriterionScore, ScoreResult } from '../domain/types'
import { BASIC_NOTICE, keyPointCoverage } from './basicWriting'
import { normalizeWord, tokenize } from './normalize'

/**
 * Offline heuristic scoring for the seven speaking tasks, from the browser's
 * speech recognition transcript, its confidence values and the mic level meter.
 * Criteria and maximums follow Pearson's published rubric; the judgements are
 * rough approximations for practice feedback.
 */

export const SPEECH_NOTICE = 'Speaking needs Chrome or an AI provider for full scoring'

/** What a speaking view submits. */
export type SpeakingResponse = {
  transcript: string
  /** Seconds of speech (first to last voiced moment), or the recording length if unmetered. */
  durationSec: number
  speechRecognitionAvailable: boolean
  /** Recognition confidence (0..1) for each final result. */
  confidences?: number[]
  /** Silent gaps of 1 s or more between voiced stretches. */
  pauses?: number
}

export const EMPTY_SPEAKING_RESPONSE: SpeakingResponse = { transcript: '', durationSec: 0, speechRecognitionAvailable: true }

/** Coerces whatever was stored as a response into a SpeakingResponse (non-objects count as empty). */
export function toSpeakingResponse(r: unknown): SpeakingResponse {
  if (typeof r !== 'object' || r === null) return EMPTY_SPEAKING_RESPONSE
  const o = r as Record<string, unknown>
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined)
  return {
    transcript: typeof o.transcript === 'string' ? o.transcript : '',
    durationSec: num(o.durationSec) ?? 0,
    speechRecognitionAvailable: o.speechRecognitionAvailable !== false,
    confidences: Array.isArray(o.confidences) ? o.confidences.filter((c): c is number => typeof c === 'number') : undefined,
    pauses: num(o.pauses),
  }
}

type Key = 'content' | 'appropriacy' | 'fluency' | 'pronunciation' | 'vocabulary'

const LABELS: Record<Key, string> = {
  content: 'Content',
  appropriacy: 'Appropriacy',
  fluency: 'Oral fluency',
  pronunciation: 'Pronunciation',
  vocabulary: 'Vocabulary',
}

const RUBRIC: Record<SpeakingQuestion['type'], [Key, number][]> = {
  'read-aloud': [['content', 5], ['fluency', 5], ['pronunciation', 5]],
  'repeat-sentence': [['content', 3], ['fluency', 5], ['pronunciation', 5]],
  'describe-image': [['content', 5], ['fluency', 5], ['pronunciation', 5]],
  'retell-lecture': [['content', 6], ['fluency', 5], ['pronunciation', 5]],
  'answer-short-question': [['vocabulary', 1]],
  'summarize-group-discussion': [['content', 6], ['fluency', 5], ['pronunciation', 5]],
  'respond-to-situation': [['appropriacy', 6], ['fluency', 5], ['pronunciation', 5]],
}

/** The criteria (key, label, maximum) for a speaking type, shared by the basic and AI scorers. */
export function speakingCriteria(type: SpeakingQuestion['type']): { key: Key; label: string; max: number }[] {
  return RUBRIC[type].map(([key, max]) => ({ key, label: LABELS[key], max }))
}

const WPM_LOW = 110
const WPM_HIGH = 170

const words = (s: string) => tokenize(s).map(normalizeWord).filter(Boolean)

/** Length of the longest common subsequence of two word lists. */
function lcs(a: string[], b: string[]): number {
  let prev = new Array<number>(b.length + 1).fill(0)
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array<number>(b.length + 1).fill(0)
    for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1])
    prev = cur
  }
  return prev[b.length]
}

/** The words the speaker should say, for RA and RS. */
function targetText(q: SpeakingQuestion): string | null {
  if (q.type === 'read-aloud') return q.text
  if (q.type === 'repeat-sentence') return q.sentence
  return null
}

/** A reasonable length of answer in seconds, used when only duration can be judged. */
function expectedSec(q: SpeakingQuestion): number {
  const target = targetText(q)
  if (target) return Math.max(2, words(target).length / 2.5)
  switch (q.type) {
    case 'summarize-group-discussion':
      return 60
    case 'answer-short-question':
      return 1
    default:
      return 30
  }
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

/** ASQ normalisation: "11:00" → "11", other internal colons removed ("11:30" → "1130"). */
const asqWords = (s: string) =>
  words(s.replace(/(\d+):00\b/g, '$1')).map((w) => w.replace(/:/g, '')).filter(Boolean)

/** Spoken-answer check for ASQ: an accepted answer (or its simple -s/-es plural) appears as whole words. */
function mentions(transcript: string, answer: string): boolean {
  const said = ` ${asqWords(transcript).join(' ')} `
  const target = asqWords(answer).join(' ')
  if (!target) return false
  return [target, `${target}s`, `${target}es`].some((t) => said.includes(` ${t} `))
}

export function scoreSpeakingBasic(q: SpeakingQuestion, input: SpeakingResponse): ScoreResult {
  const rubric = RUBRIC[q.type]
  const transcript = (input.transcript ?? '').trim()
  const said = words(transcript)
  const duration = Math.max(0, input.durationSec || 0)
  const modelAnswer = 'modelAnswer' in q ? q.modelAnswer : undefined
  const result = (criteria: CriterionScore[], notice: string): ScoreResult => ({
    method: 'basic',
    criteria,
    total: criteria.reduce((a, c) => a + c.score, 0),
    max: rubric.reduce((a, [, m]) => a + m, 0),
    notice,
    modelAnswer,
    transcript: transcript || undefined,
  })

  // Without recognition only the length of the answer can be judged.
  if (!input.speechRecognitionAvailable) {
    const expected = expectedSec(q)
    const longEnough = duration >= expected * 0.4 && q.type !== 'answer-short-question'
    return result(
      rubric.map(([key, max]) => {
        if (key !== 'fluency')
          return { key, label: LABELS[key], score: 0, max, feedback: 'Not scored: this browser has no speech recognition.' }
        const score = longEnough ? Math.round(max * clamp(duration / expected)) : 0
        return {
          key,
          label: LABELS[key],
          score,
          max,
          feedback: longEnough
            ? `Scored from length only: you spoke for about ${Math.round(duration)} s.`
            : 'The answer was too short (or silent) to score.',
        }
      }),
      SPEECH_NOTICE,
    )
  }

  if (q.type === 'answer-short-question') {
    const ok = said.length > 0 && q.acceptedAnswers.some((a) => mentions(transcript, a))
    return result(
      [
        {
          key: 'vocabulary',
          label: LABELS.vocabulary,
          score: ok ? 1 : 0,
          max: 1,
          feedback: ok ? 'Correct.' : `Expected: ${q.acceptedAnswers.join(' or ')}.`,
        },
      ],
      BASIC_NOTICE,
    )
  }

  const scores = {} as Record<Key, { score: number; feedback: string }>
  const maxOf = (k: Key) => rubric.find(([key]) => key === k)?.[1] ?? 0

  // Content: words of the target said in order (RA, RS), or key-point coverage (others).
  const target = targetText(q)
  let contentRatio: number
  if (target) {
    const want = words(target)
    const got = lcs(want, said)
    contentRatio = want.length ? got / want.length : 0
    scores.content = { score: Math.round(contentRatio * maxOf('content')), feedback: `${got} of ${want.length} words said in order.` }
  } else {
    const kp = 'keyPoints' in q ? q.keyPoints : []
    const { covered, total } = keyPointCoverage(kp, transcript)
    contentRatio = total ? covered / total : 0
    const key: Key = q.type === 'respond-to-situation' ? 'appropriacy' : 'content'
    scores[key] = { score: Math.round(contentRatio * maxOf(key)), feedback: `Covers about ${covered} of ${total} key points.` }
  }

  // Oral fluency: speaking rate in words per minute, minus a point per long pause.
  const pauses = input.pauses ?? 0
  const fmax = maxOf('fluency')
  if (said.length === 0 || duration <= 0) {
    scores.fluency = { score: 0, feedback: 'No speech detected.' }
  } else {
    const wpm = said.length / (duration / 60)
    const rate = wpm < WPM_LOW ? wpm / WPM_LOW : wpm > WPM_HIGH ? WPM_HIGH / wpm : 1
    const score = clamp(Math.round(fmax * rate) - pauses, 0, fmax)
    const pace = wpm < WPM_LOW ? 'a little slow' : wpm > WPM_HIGH ? 'rushed' : 'a natural pace'
    scores.fluency = {
      score,
      feedback: `About ${Math.round(wpm)} words a minute (${pace}; aim for ${WPM_LOW}–${WPM_HIGH}).${pauses ? ` ${pauses} long pause${pauses === 1 ? '' : 's'}.` : ''}`,
    }
  }

  // Pronunciation: average recognition confidence, 0.4 → 0 up to 0.9 → full marks.
  const pmax = maxOf('pronunciation')
  const conf = (input.confidences ?? []).filter((c) => c > 0)
  if (said.length === 0) {
    scores.pronunciation = { score: 0, feedback: 'No speech detected.' }
  } else if (conf.length) {
    const avg = conf.reduce((a, c) => a + c, 0) / conf.length
    scores.pronunciation = {
      score: Math.round(pmax * clamp((avg - 0.4) / 0.5)),
      feedback: `Speech recognition was ${Math.round(avg * 100)}% confident it understood you.`,
    }
  } else {
    // Some browsers report no confidence: estimate from how much was recognised.
    const est = target ? contentRatio : 0.6
    scores.pronunciation = { score: Math.round(pmax * est), feedback: 'Estimated: the recogniser gave no confidence data.' }
  }

  // A response with no relevant content gets nothing for delivery either.
  const zeroAll = said.length === 0 || contentRatio === 0
  const criteria: CriterionScore[] = rubric.map(([key, max]) => ({
    key,
    label: LABELS[key],
    score: zeroAll ? 0 : scores[key].score,
    max,
    feedback:
      zeroAll && said.length > 0 && key !== 'content' && key !== 'appropriacy'
        ? 'Not scored because content scored 0.'
        : scores[key].feedback,
  }))
  return result(criteria, BASIC_NOTICE)
}
