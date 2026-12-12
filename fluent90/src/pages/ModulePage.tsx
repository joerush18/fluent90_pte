import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import GeminiVoicePrompt from '../components/onboarding/GeminiVoicePrompt'
import Button from '../components/ui/Button'
import { getQuestions } from '../content'
import { questionTitle } from '../content/questionTitle'
import { STUDY_NOTES } from '../content/studyNotes'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTION_ACCENTS, SECTION_TITLES } from '../domain/sections'
import type { QuestionTypeId } from '../domain/types'
import { isTypeReady } from '../questions/registry'
import { listAttempts } from '../storage/attempts'
import { activeVoice } from '../audio/cloudVoice'
import { loadSettings } from '../storage/settings'
import { BackLink, DIFFICULTY, practicePath } from './PracticeRunner'

/** Best score (%) per question id, from practice attempts saved in this browser. */
const VOICE_PROMPT_KEY = 'fluent90.voicePromptDismissed'

/** True when the module plays recordings and no AI voice is ready (none chosen, or no key for it). */
function needsVoicePrompt(questions: object[]): boolean {
  if (!questions.some((q) => 'audio' in q)) return false
  if (activeVoice(loadSettings())) return false
  try {
    return sessionStorage.getItem(VOICE_PROMPT_KEY) !== '1'
  } catch {
    return true
  }
}

async function bestByQuestion(type: QuestionTypeId): Promise<Record<string, number>> {
  const best: Record<string, number> = {}
  for (const a of await listAttempts({ type })) {
    if (a.auto || a.result.max <= 0) continue
    const p = Math.round((a.result.total / a.result.max) * 100)
    best[a.questionId] = Math.max(best[a.questionId] ?? 0, p)
  }
  return best
}

export default function ModulePage() {
  const { typeId } = useParams()
  const [params] = useSearchParams()
  if (!typeId || !Object.hasOwn(QUESTION_TYPES, typeId)) {
    return (
      <div className="mx-auto max-w-xl space-y-6 py-12 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Question type not found</h1>
        <p className="text-slate-600 dark:text-slate-400">That practice page does not exist.</p>
        <BackLink />
      </div>
    )
  }
  const type = typeId as QuestionTypeId
  // Old links: /practice/<type>?q=<id> → /practice/<type>/<id>
  const oldId = params.get('q')
  if (oldId) return <Navigate replace to={practicePath(type, oldId)} />
  return <Module key={type} type={type} />
}

function Module({ type }: { type: QuestionTypeId }) {
  const def = QUESTION_TYPES[type]
  const note = STUDY_NOTES[type]
  const ready = isTypeReady(type)
  const questions = ready ? getQuestions(type) : []
  const navigate = useNavigate()
  const [best, setBest] = useState<Record<string, number>>({})
  const [voicePrompt, setVoicePrompt] = useState(() => needsVoicePrompt(questions))

  function dismissVoicePrompt() {
    try {
      sessionStorage.setItem(VOICE_PROMPT_KEY, '1') // once per visit, so it does not nag on every module
    } catch {
      // storage unavailable: just close it
    }
    setVoicePrompt(false)
  }

  useEffect(() => {
    let live = true
    bestByQuestion(type)
      .then((b) => live && setBest(b))
      .catch(() => {}) // storage unavailable: list without scores
    return () => {
      live = false
    }
  }, [type])

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-4">
        <BackLink />
        <div className="flex items-center gap-4">
          <span
            className={`inline-flex h-12 min-w-12 items-center justify-center rounded-xl px-2 text-sm font-extrabold tracking-wide shadow-[2px_2px_0_#2D3748] dark:shadow-[2px_2px_0_#0B0F19] ${SECTION_ACCENTS[def.section]}`}
            aria-hidden
          >
            {def.short}
          </span>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">{SECTION_TITLES[def.section]}</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{def.label}</h1>
          </div>
        </div>
      </header>

      <section aria-labelledby="about" className="clay space-y-3 p-6">
        <h2 id="about" className="text-lg font-semibold text-slate-900 dark:text-white">
          About this task
        </h2>
        <p className="text-slate-700 dark:text-slate-300">{note.tests}</p>
        {note.timing && <p className="text-sm text-slate-600 dark:text-slate-400">{note.timing}</p>}
        <p className="text-sm text-slate-600 dark:text-slate-400">{note.scoring[0]}</p>
        <Link
          to={`/study/${type}`}
          className="inline-flex min-h-[44px] items-center text-sm font-bold text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300"
        >
          Study notes
        </Link>
      </section>

      {ready ? (
        <>
          <div className="flex flex-wrap gap-3">
            <Link to={practicePath(type, questions[0].id)} className="clay-btn clay-btn-primary min-h-[48px] px-5 text-sm">
              Start with question 1
            </Link>
            <Button
              variant="secondary"
              onClick={() => navigate(practicePath(type, questions[Math.floor(Math.random() * questions.length)].id))}
            >
              Random question
            </Button>
          </div>

          <ol aria-label="Questions" className="space-y-3">
            {questions.map((q, i) => {
              const title = questionTitle(q)
              const score = best[q.id]
              return (
                <li key={q.id}>
                  <Link
                    to={practicePath(type, q.id)}
                    className="clay-sm flex min-h-[56px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 motion-safe:transition motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <span className="font-bold text-slate-900 dark:text-white">Question {i + 1}</span>
                    {title && <span className="min-w-0 flex-1 truncate text-sm text-slate-600 dark:text-slate-400">{title}</span>}
                    <span className="ml-auto flex items-center gap-2">
                      <span className="clay-chip !py-0 text-xs">{DIFFICULTY[q.difficulty]}</span>
                      {score !== undefined && (
                        <span className="text-xs font-bold tabular-nums text-slate-700 dark:text-slate-300">{`Best ${score}%`}</span>
                      )}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </>
      ) : (
        <p className="text-slate-600 dark:text-slate-400">This question type is not available right now. Try another question type.</p>
      )}
      {voicePrompt && <GeminiVoicePrompt onSetUp={() => navigate('/settings')} onDismiss={dismissVoicePrompt} />}
    </div>
  )
}
