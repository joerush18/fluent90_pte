import { describeChart } from '../components/charts/ImageChart'
import type { SpeakingQuestion, WritingQuestion } from '../content/schema'
import { AI_TIMEOUT_MS, AiError, getProvider, type AiScoreRequest, type AiScoreResult, type ScoringProvider } from '../ai/provider'
import { rubricFor } from '../ai/prompts'
import { QUESTION_TYPES } from '../domain/questionTypes'
import type { CriterionScore, Question, ScoreResult } from '../domain/types'
import type { Settings } from '../storage/settings'
import { scoreSpeakingBasic, speakingCriteria, toSpeakingResponse, type SpeakingResponse } from './basicSpeaking'
import { countWords, scoreWritingBasic, writingCriteria, writingForm } from './basicWriting'
import { scoreObjective } from './objective'
import { loadWordList } from './wordlist'

const WORDLIST_TIMEOUT_MS = 5000

/** Extra inputs that are not part of the stored response. */
export type ScoreExtras = { audio?: Blob }

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | undefined> {
  let id: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<undefined>((resolve) => {
    id = setTimeout(() => resolve(undefined), ms)
  })
  return Promise.race([p, timeout]).finally(() => clearTimeout(id))
}

const isWriting = (q: Question): q is WritingQuestion =>
  q.type === 'summarize-written-text' || q.type === 'write-essay' || q.type === 'summarize-spoken-text'

const audioText = (a: { script: string } | { dialogue: { speaker: number; text: string }[] }) =>
  'script' in a ? a.script : a.dialogue.map((t) => `Speaker ${t.speaker}: ${t.text}`).join('\n')

const failureNotice = (reason: string) => `AI scoring failed (${reason}) — showing basic scoring`

/** AiError messages are fixed templates without secrets; anything else gets a generic reason. */
const reasonOf = (e: unknown) => (e instanceof AiError ? e.message : 'unexpected error')

/** Wait before retrying after HTTP 429: the server's Retry-After, else this, capped at RETRY_WAIT_MAX_MS. */
export const RETRY_WAIT_DEFAULT_MS = 2000
export const RETRY_WAIT_MAX_MS = 10_000

/**
 * Longest a scoring run can wait on the AI: each stage is one call, a capped
 * rate-limit wait and one retry; Whisper + scoring is two stages.
 */
export const aiMaxWaitMs = (stages: 1 | 2) => stages * (2 * AI_TIMEOUT_MS + RETRY_WAIT_MAX_MS)

/** Retrying these cannot help: a bad key or setting fails again, and a timeout would double the wait. */
const NO_RETRY = new Set(['auth', 'config', 'timeout'])

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Runs an AI call, retrying once on a failure that may be passing. */
async function twice<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call()
  } catch (e) {
    if (e instanceof AiError && NO_RETRY.has(e.kind)) throw e
    if (e instanceof AiError && e.kind === 'rate-limit')
      await sleep(Math.min(RETRY_WAIT_MAX_MS, e.retryAfterMs ?? RETRY_WAIT_DEFAULT_MS))
    return call()
  }
}

const total = (c: CriterionScore[]) => c.reduce((a, x) => a + x.score, 0)

function aiResult(ai: AiScoreResult, criteria: CriterionScore[], extra: Partial<ScoreResult>): ScoreResult {
  return {
    method: 'ai',
    criteria,
    total: total(criteria),
    max: criteria.reduce((a, x) => a + x.max, 0),
    feedback: ai.overallFeedback || undefined,
    ...extra,
  }
}

/** Sets every criterion to 0, explaining why, as the basic scorers do. */
function zeroed(criteria: CriterionScore[], because: string, keep: string[]): CriterionScore[] {
  return criteria.map((c) =>
    keep.includes(c.key) ? c : { ...c, score: 0, feedback: `Not scored because ${because} scored 0.` },
  )
}

/* ---------- Writing ---------- */

function writingPrompt(q: WritingQuestion): string {
  if (q.type === 'summarize-written-text') return `Summarise this passage in one sentence (5–75 words):\n\n${q.passage}`
  if (q.type === 'write-essay') return `Write a 200–300 word essay on:\n\n${q.prompt}`
  return `Summarise this recording in 50–70 words. Recording transcript:\n\n${audioText(q.audio)}`
}

async function scoreWriting(q: WritingQuestion, text: string, settings: Settings): Promise<ScoreResult> {
  // If the word list fails or stalls (offline, slow chunk fetch), score without the spelling penalty.
  const words = await withTimeout(loadWordList(), WORDLIST_TIMEOUT_MS).catch(() => undefined)
  const basic = scoreWritingBasic(q, text, words)
  // An empty answer scores 0 whatever an AI would say.
  if (settings.provider === 'none' || countWords(text) === 0) return basic

  const req: AiScoreRequest = {
    typeId: q.type,
    prompt: writingPrompt(q),
    response: text,
    criteria: writingCriteria(q.type).map((c) => ({ ...c, rubric: rubricFor(q.type, c.key) })),
    keyPoints: q.keyPoints,
  }
  const provider = getProvider(settings)
  let ai: AiScoreResult
  try {
    ai = await twice(() => provider.scoreText(req))
  } catch (e) {
    return { ...basic, notice: failureNotice(reasonOf(e)) }
  }

  // Form is a word/sentence count: computed locally, never left to the model.
  const form = writingForm(q.type, text)
  let criteria = ai.criteria.map((c) => (c.key === 'form' ? { ...c, ...form } : c))
  const content = criteria.find((c) => c.key === 'content')?.score ?? 0
  if (q.type === 'summarize-written-text' && form.score === 0) criteria = zeroed(criteria, 'form', ['form'])
  else if (q.type === 'write-essay' && form.score === 0) criteria = zeroed(criteria, 'form', ['form'])
  else if (q.type === 'write-essay' && content === 0) criteria = zeroed(criteria, 'content', ['form', 'content'])
  return aiResult(ai, criteria, { modelAnswer: q.modelAnswer })
}

/* ---------- Speaking ---------- */

const isSpeaking = (q: Question): q is SpeakingQuestion => QUESTION_TYPES[q.type].scoring === 'speaking'

function speakingPrompt(q: Exclude<SpeakingQuestion, { type: 'answer-short-question' }>): string {
  switch (q.type) {
    case 'read-aloud':
      return `Read this text aloud:\n\n${q.text}`
    case 'repeat-sentence':
      return `Repeat this sentence exactly as heard:\n\n${q.sentence}`
    case 'describe-image':
      return `Describe this image in detail (about 40 seconds). The image: ${describeChart(q.chart)}`
    case 'retell-lecture':
      return `Retell this lecture in your own words (about 40 seconds). Lecture transcript:\n\n${audioText(q.audio)}`
    case 'summarize-group-discussion':
      return `Summarise this group discussion (up to 2 minutes). Discussion transcript:\n\n${audioText(q.audio)}`
    case 'respond-to-situation':
      return `Respond to this situation as if speaking to the person involved (about 40 seconds):\n\n${q.situation}`
  }
}

function speakingResponseText(transcript: string, input: SpeakingResponse): string {
  const facts = [`Speaking time: about ${Math.round(input.durationSec)} s`]
  if (input.pauses != null) facts.push(`long pauses (1 s or more): ${input.pauses}`)
  return `${transcript || '(nothing recognised)'}\n\n[${facts.join('; ')}]`
}

async function scoreSpeaking(
  q: SpeakingQuestion,
  input: SpeakingResponse,
  settings: Settings,
  audio?: Blob,
): Promise<ScoreResult> {
  const basic = scoreSpeakingBasic(q, input)
  if (settings.provider === 'none') return basic
  const provider = getProvider(settings)

  // Groq: Whisper transcribes the recording more accurately than the browser does.
  let transcript = input.transcript.trim()
  let whisper = false
  if (audio && provider.transcribe) {
    try {
      transcript = (await twice(() => provider.transcribe!(audio))).text
      whisper = true
    } catch (e) {
      return { ...basic, notice: failureNotice(reasonOf(e)) }
    }
  }

  // ASQ is a word match: no AI needed, but a Whisper transcript is a better input for it.
  if (q.type === 'answer-short-question') {
    return whisper ? scoreSpeakingBasic(q, { ...input, transcript, speechRecognitionAvailable: true }) : basic
  }

  const useAudio = !!audio && !!provider.scoreAudio && !whisper
  // Nothing to judge: no recording for the audio model and no words heard.
  if (!useAudio && !transcript) return whisper ? scoreSpeakingBasic(q, { ...input, transcript: '' }) : basic

  const req: AiScoreRequest = {
    typeId: q.type,
    prompt: speakingPrompt(q),
    response: speakingResponseText(transcript, input),
    criteria: speakingCriteria(q.type).map((c) => ({ ...c, rubric: rubricFor(q.type, c.key) })),
    keyPoints: 'keyPoints' in q ? q.keyPoints : undefined,
  }
  let ai: AiScoreResult
  try {
    ai = await twice(() => (useAudio ? scoreAudioWith(provider, req, audio!) : provider.scoreText(req)))
  } catch (e) {
    // Whisper heard the answer better than the browser did: fall back on its transcript.
    const fallback = whisper ? scoreSpeakingBasic(q, { ...input, transcript, speechRecognitionAvailable: true }) : basic
    return { ...fallback, notice: failureNotice(reasonOf(e)) }
  }

  // As in basic scoring: a response with no relevant content gets nothing for delivery either.
  const contentKey = q.type === 'respond-to-situation' ? 'appropriacy' : 'content'
  const content = ai.criteria.find((c) => c.key === contentKey)?.score ?? 0
  const criteria = content === 0 ? zeroed(ai.criteria, contentKey, [contentKey]) : ai.criteria
  return aiResult(ai, criteria, {
    modelAnswer: 'modelAnswer' in q ? q.modelAnswer : undefined,
    transcript: transcript || undefined,
  })
}

const scoreAudioWith = (p: ScoringProvider, req: AiScoreRequest, audio: Blob) => p.scoreAudio!({ ...req, audio })

/**
 * The single scoring entry point for every question view.
 * Exact types are scored locally; writing and speaking go to the chosen AI
 * provider when there is one, falling back to the basic heuristics on any failure.
 */
export async function scoreAttempt(q: Question, response: unknown, settings: Settings, extras: ScoreExtras = {}): Promise<ScoreResult> {
  if (QUESTION_TYPES[q.type].scoring === 'exact') return scoreObjective(q, response)
  if (isWriting(q)) return scoreWriting(q, typeof response === 'string' ? response : '', settings)
  if (isSpeaking(q)) return scoreSpeaking(q, toSpeakingResponse(response), settings, extras.audio)
  throw new Error(`Scoring for ${q.type} is not available yet`)
}
