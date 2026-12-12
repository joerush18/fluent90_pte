import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import ResultPanel from '../components/results/ResultPanel'
import { getQuestions } from '../content'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTION_ACCENTS, SECTION_TITLES } from '../domain/sections'
import type { Attempt, ProviderId, Question, QuestionTypeId, ScoreResult } from '../domain/types'
import { QUESTION_VIEWS, isTypeReady } from '../questions/registry'
import { aiMaxWaitMs, scoreAttempt } from '../scoring/scoreAttempt'
import { saveAttempt, saveRecording } from '../storage/attempts'
import { loadSettings } from '../storage/settings'

export const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard' } as const

/** "Scoring…" copy with the real worst case: Groq speaking is Whisper then scoring (two stages). */
export function scoringMessage(provider: ProviderId, type: QuestionTypeId): string {
  if (provider === 'none') return 'Scoring…'
  const stages = (provider === 'groq' || provider === 'openai') && QUESTION_TYPES[type].scoring === 'speaking' ? 2 : 1
  const minutes = Math.ceil(aiMaxWaitMs(stages) / 60_000)
  return `Scoring with AI… usually a few seconds; if the provider is slow or busy, up to ${minutes} minutes.`
}

/** `/practice/<type>` is the module page; add a question id for the practice screen. */
export function practicePath(type: QuestionTypeId, questionId?: string): string {
  return questionId ? `/practice/${type}/${questionId}` : `/practice/${type}`
}

export function BackLink({ to = '/practice', label = 'All question types' }: { to?: string; label?: string }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-white"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
        <path d="M12.6 4.6 7.2 10l5.4 5.4-1.4 1.4L4.4 10l6.8-6.8z" />
      </svg>
      {label}
    </Link>
  )
}

function Unavailable({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-xl space-y-6 py-12 text-center">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">{title}</h1>
      <p className="text-slate-500 dark:text-slate-400">{body}</p>
      <BackLink />
    </div>
  )
}

export default function PracticeRunner() {
  const { typeId, questionId } = useParams()
  const [params] = useSearchParams()
  if (!typeId || !Object.hasOwn(QUESTION_TYPES, typeId)) {
    return <Unavailable title="Unknown question type" body="That practice page does not exist." />
  }
  const type = typeId as QuestionTypeId
  if (!isTypeReady(type)) {
    return (
      <Unavailable
        title={QUESTION_TYPES[type].label}
        body="This question type is not available right now. Try another question type."
      />
    )
  }
  // Old links: /practice/<type>?q=<id> → /practice/<type>/<id>
  const oldId = params.get('q')
  if (!questionId && oldId) return <Navigate replace to={practicePath(type, oldId)} />
  return <Runner key={type} type={type} questions={getQuestions(type)} questionId={questionId} />
}

function Runner({ type, questions, questionId }: { type: QuestionTypeId; questions: Question[]; questionId?: string }) {
  const def = QUESTION_TYPES[type]
  const navigate = useNavigate()
  const found = questions.findIndex((q) => q.id === questionId)
  const index = found < 0 ? 0 : found
  const question = questions[index]
  const total = questions.length

  function go(i: number) {
    navigate(practicePath(type, questions[(i + total) % total].id))
  }

  function random() {
    if (total < 2) return
    const r = Math.floor(Math.random() * (total - 1))
    go(r >= index ? r + 1 : r) // never the current question
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-5">
        <BackLink to={practicePath(type)} label={`Back to ${def.label}`} />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className={`rounded-full px-2.5 py-0.5 font-bold ${SECTION_ACCENTS[def.section]}`}>
                {SECTION_TITLES[def.section]}
              </span>
              <span className="clay-chip !py-0 text-xs">
                {DIFFICULTY[question.difficulty]}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {def.label}
            </h1>
            <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400" aria-live="polite">
              {`Question ${index + 1} of ${total}`}
            </p>
          </div>
          <nav aria-label="Questions" className="flex items-center gap-2">
            <Button size="sm" onClick={() => go(index - 1)} disabled={total < 2}>
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
                <path d="M12.6 4.6 7.2 10l5.4 5.4-1.4 1.4L4.4 10l6.8-6.8z" />
              </svg>
              Prev
            </Button>
            <Button size="sm" onClick={random} disabled={total < 2}>
              Random
            </Button>
            <Button size="sm" onClick={() => go(index + 1)} disabled={total < 2}>
              Next
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
                <path d="m7.4 4.6 5.4 5.4-5.4 5.4 1.4 1.4 6.8-6.8-6.8-6.8z" />
              </svg>
            </Button>
          </nav>
        </div>
      </header>

      {/* Keyed by question: every question starts with fresh view, flow and result state. */}
      <QuestionStage key={question.id} question={question} onNext={total > 1 ? () => go(index + 1) : undefined} />
    </div>
  )
}

type Outcome = { response: unknown; result: ScoreResult; provider: ProviderId; recording?: Blob }

/** onNext is left out when the type has only one question, so there is nowhere to go. */
function QuestionStage({ question, onNext }: { question: Question; onNext?: () => void }) {
  const View = QUESTION_VIEWS[question.type]!
  const [round, setRound] = useState(0)
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)
  // AI scoring can take a while; if the user leaves meanwhile, the abandoned attempt is not saved.
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (!outcome) return
    const el = resultRef.current
    el?.focus({ preventScroll: true })
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [outcome])

  async function submit(response: unknown, recording?: Blob) {
    if (busy || outcome) return
    setBusy(true)
    setError(null)
    const settings = loadSettings()
    try {
      const result = await scoreAttempt(question, response, settings, { audio: recording })
      if (!mounted.current) return
      setOutcome({ response, result, provider: settings.provider, recording })
      const attempt: Attempt = {
        id: crypto.randomUUID(),
        questionId: question.id,
        type: question.type,
        mode: 'practice',
        response,
        result,
        provider: settings.provider,
        createdAt: Date.now(),
      }
      try {
        await saveAttempt(attempt)
        // Stored under the attempt's id; if this fails the score still shows and the recording plays from memory.
        if (recording) await saveRecording(attempt.id, recording).catch(() => {})
      } catch {
        setSaveFailed(true)
      }
    } catch (e) {
      if (!mounted.current) return
      setError(e instanceof Error ? e.message : 'Scoring failed. Please try again.')
    } finally {
      if (mounted.current) setBusy(false)
    }
  }

  function tryAgain() {
    setOutcome(null)
    setSaveFailed(false)
    setRound((r) => r + 1)
  }

  return (
    <div className="space-y-8">
      <View
        key={round}
        question={question}
        strict={false}
        disabled={busy || outcome != null}
        onSubmit={submit}
        onSkip={onNext}
      />

      {busy && (
        <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
          {scoringMessage(loadSettings().provider, question.type)}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </p>
      )}

      {outcome && (
        <div ref={resultRef} tabIndex={-1} className="scroll-mt-6 space-y-3 focus:outline-none">
          {saveFailed && (
            <p role="alert" className="text-sm text-amber-700 dark:text-amber-300">
              Your score could not be saved on this device, so it will not appear in your stats.
            </p>
          )}
          <ResultPanel
            question={question}
            response={outcome.response}
            result={outcome.result}
            provider={outcome.provider}
            recording={outcome.recording}
            actions={
              <>
                <Button variant={onNext ? 'secondary' : 'primary'} onClick={tryAgain}>
                  Try again
                </Button>
                {onNext && (
                  <Button variant="primary" onClick={onNext}>
                    Next question
                  </Button>
                )}
              </>
            }
          />
        </div>
      )}
    </div>
  )
}
