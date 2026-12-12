import { useEffect, useId, useState, type ReactNode } from 'react'
import type { ProviderId, Question, ScoreResult } from '../../domain/types'
import { answerReview, type ReviewRow } from './answerReview'

const PROVIDER_NAMES: Record<ProviderId, string> = { none: 'None', ollama: 'Ollama', gemini: 'Gemini', groq: 'Groq' }

export function methodLabel(method: ScoreResult['method'], provider: ProviderId): string {
  if (method === 'exact') return 'Exact'
  if (method === 'basic') return 'Basic scoring'
  return `Scored by ${PROVIDER_NAMES[provider]}`
}

const pct = (score: number, max: number) => (max > 0 ? Math.round((score / max) * 100) : 0)

function tone(p: number) {
  if (p >= 79) return { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' }
  if (p >= 50) return { bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' }
  return { bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' }
}

function Bar({ value, max, className = 'h-1.5' }: { value: number; max: number; className?: string }) {
  const p = pct(value, max)
  return (
    <div className={`w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${className}`} aria-hidden>
      <div className={`h-full rounded-full ${tone(p).bar} transition-[width] duration-500`} style={{ width: `${p}%` }} />
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h3 id={id} className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {title}
      </h3>
      {children}
    </section>
  )
}

function Mark({ ok }: { ok: boolean | null }) {
  if (ok == null) return null
  return ok ? (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
      <svg viewBox="0 0 20 20" className="h-3 w-3 fill-current" aria-hidden>
        <path d="M8 13.2 4.8 10l-1.4 1.4L8 16 17 7l-1.4-1.4z" />
      </svg>
      <span className="sr-only">Correct</span>
    </span>
  ) : (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400">
      <svg viewBox="0 0 20 20" className="h-3 w-3 fill-current" aria-hidden>
        <path d="M14.6 4 10 8.6 5.4 4 4 5.4 8.6 10 4 14.6 5.4 16l4.6-4.6 4.6 4.6 1.4-1.4-4.6-4.6L16 5.4z" />
      </svg>
      <span className="sr-only">Incorrect</span>
    </span>
  )
}

function Answers({ rows, ordered }: { rows: ReviewRow[]; ordered: boolean }) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
      {rows.map((r, i) => (
        <li key={i} className="flex items-start gap-3 px-4 py-3 text-sm">
          <span className="w-auto shrink-0 pt-0.5 text-xs font-medium tabular-nums text-slate-400 sm:w-40 dark:text-slate-500">
            {r.label}
          </span>
          <span className="min-w-0 flex-1 text-slate-800 dark:text-slate-100">
            <span className="font-medium">{r.expected}</span>
            {r.given !== undefined && r.ok === false && (
              <span className="mt-0.5 block text-slate-500 dark:text-slate-400">
                {r.given ? (
                  <>
                    You answered:{' '}
                    <span className="text-rose-600 line-through decoration-rose-400/60 dark:text-rose-400">{r.given}</span>
                  </>
                ) : (
                  'Not answered'
                )}
              </span>
            )}
          </span>
          <Mark ok={r.ok} />
        </li>
      ))}
    </List>
  )
}

export type ResultPanelProps = {
  question: Question
  response: unknown
  result: ScoreResult
  provider: ProviderId
  /** Buttons rendered in the panel footer (Try again, Next question). */
  actions?: ReactNode
  /** The user's own speaking recording, offered for playback. */
  recording?: Blob
}

/** Plays back a recording from an object URL that is revoked when it unmounts. */
function Recording({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])
  if (!url) return null
  return <audio controls src={url} aria-label="Your recording" className="w-full" />
}

export default function ResultPanel({ question, response, result, provider, actions, recording }: ResultPanelProps) {
  const overall = pct(result.total, result.max)
  const rows = answerReview(question, response)
  const keyPoints = 'keyPoints' in question ? question.keyPoints : []
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
    >
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-100 p-6 sm:p-8 dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h2 id={headingId} className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Your score
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30">
              {methodLabel(result.method, provider)}
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {`${result.total} / ${result.max}`}
            </span>
            <span className={`text-lg font-semibold tabular-nums ${tone(overall).text}`}>{overall}%</span>
          </div>
        </div>
        <div className="w-full max-w-xs flex-1">
          <Bar value={result.total} max={result.max} className="h-2" />
        </div>
      </div>

      <div className="space-y-8 p-6 sm:p-8">
        {result.notice && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            {result.notice}
          </p>
        )}

        {result.feedback && (
          <Section title="Examiner feedback">
            <p className="text-[15px] leading-7 text-slate-700 dark:text-slate-200">{result.feedback}</p>
          </Section>
        )}

        <Section title="Breakdown">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-slate-500 dark:text-slate-400">
                  <th scope="col" className="pb-2 font-medium">Criterion</th>
                  <th scope="col" className="w-48 pb-2 font-medium">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.criteria.map((c) => (
                  <tr key={c.key} className="align-top">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-800 dark:text-slate-100">{c.label}</div>
                      {c.feedback && <div className="mt-1 text-slate-500 dark:text-slate-400">{c.feedback}</div>}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-14 shrink-0 tabular-nums text-slate-700 dark:text-slate-200">
                          {`${c.score}/${c.max}`}
                        </span>
                        <Bar value={c.score} max={c.max} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {rows.length > 0 && (
          <Section title="Correct answers">
            <Answers rows={rows} ordered={question.type === 'reorder-paragraphs'} />
          </Section>
        )}

        {(result.modelAnswer || keyPoints.length > 0) && (
          <details className="group rounded-xl border border-slate-200 dark:border-slate-800">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-200 dark:hover:bg-slate-800/50 [&::-webkit-details-marker]:hidden">
              <span>{keyPoints.length > 0 ? 'Model answer and key points' : 'Model answer'}</span>
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current transition-transform group-open:rotate-180" aria-hidden>
                <path d="m5.4 7.2 4.6 4.6 4.6-4.6L16 8.6l-6 6-6-6z" />
              </svg>
            </summary>
            <div className="space-y-6 border-t border-slate-100 p-4 dark:border-slate-800">
              {result.modelAnswer && (
                <Section title="Model answer">
                  <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-[15px] leading-7 text-slate-700 dark:bg-slate-800/50 dark:text-slate-200">
                    {result.modelAnswer}
                  </p>
                </Section>
              )}
              {keyPoints.length > 0 && (
                <Section title="Key points">
                  <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700 dark:text-slate-200">
                    {keyPoints.map((k) => (
                      <li key={k}>{k}</li>
                    ))}
                  </ul>
                </Section>
              )}
            </div>
          </details>
        )}

        {recording && (
          <Section title="Playback">
            <Recording blob={recording} />
          </Section>
        )}

        {result.transcript && (
          <Section title="What we heard">
            <p className="text-[15px] leading-7 text-slate-600 dark:text-slate-300">{result.transcript}</p>
          </Section>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:px-8 dark:border-slate-800 dark:bg-slate-900/40">
          {actions}
        </div>
      )}
    </section>
  )
}
