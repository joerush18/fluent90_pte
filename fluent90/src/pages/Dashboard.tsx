import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SKILL_SERIES } from '../components/dashboard/skills'
import {
  ESTIMATE_WINDOW_DAYS,
  attemptsWithin,
  localDateKey,
  recentAttempts,
  skillTrend,
  streakDays,
  weakestTypes,
  type TrendPoint,
} from '../dashboard/stats'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTION_ACCENTS } from '../domain/sections'
import type { Attempt, Skill } from '../domain/types'
import { estimateScores, type ScoreEstimate } from '../mock/estimate'
import { listAttempts } from '../storage/attempts'

const TrendChart = lazy(() => import('../components/dashboard/TrendChart'))

type Data = {
  total: number
  windowCount: number
  estimate: ScoreEstimate | null
  trend: TrendPoint[]
  weakest: ReturnType<typeof weakestTypes>
  recent: Attempt[]
  streak: number
}

type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: Data }

export function buildDashboard(attempts: Attempt[], now: number): Data {
  const inWindow = attemptsWithin(attempts, ESTIMATE_WINDOW_DAYS, now).filter((a) => !a.auto)
  return {
    total: attempts.length,
    windowCount: inWindow.length,
    estimate: inWindow.length ? estimateScores(inWindow) : null,
    trend: skillTrend(attempts, ESTIMATE_WINDOW_DAYS, now),
    weakest: weakestTypes(attempts, 5),
    recent: recentAttempts(attempts, 8),
    streak: streakDays(attempts, now),
  }
}

const card = 'rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/60'
const linkCls =
  'rounded-lg font-medium text-indigo-600 hover:text-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300'
const primaryLink =
  'inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950'

const pct = (a: Attempt) => (a.result.max > 0 ? Math.round((a.result.total / a.result.max) * 100) : 0)
const show = (v: number | null | undefined) => (v == null ? '—' : String(v))

function when(t: number, now: number): string {
  const time = new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  const key = localDateKey(t)
  if (key === localDateKey(now)) return `Today, ${time}`
  const y = new Date(now)
  y.setDate(y.getDate() - 1)
  if (key === localDateKey(y.getTime())) return `Yesterday, ${time}`
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

function Section({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`${card} p-6 ${className}`} aria-label={title}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Skeleton() {
  const bar = 'animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/70'
  return (
    <div aria-busy="true" className="space-y-6">
      <p role="status" className="sr-only">
        Loading your progress…
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className={`${bar} h-36 sm:col-span-2 lg:col-span-1`} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${bar} h-36`} />
        ))}
      </div>
      <div className={`${bar} h-80`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${bar} h-64`} />
        <div className={`${bar} h-64`} />
      </div>
    </div>
  )
}

function Message({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className={`${card} mx-auto max-w-xl space-y-4 px-6 py-12 text-center`}>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
      <p className="text-slate-500 dark:text-slate-400">{body}</p>
      {children}
    </div>
  )
}

function ScoreTiles({ data }: { data: Data }) {
  const e = data.estimate
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:col-span-2 lg:col-span-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">Estimated overall</p>
        <p className="mt-2 text-5xl font-semibold tabular-nums tracking-tight" aria-label={`Estimated overall ${show(e?.overall)}`}>
          {show(e?.overall)}
        </p>
        <p className="mt-2 text-xs text-indigo-100">
          {data.windowCount
            ? `From ${data.windowCount} ${data.windowCount === 1 ? 'attempt' : 'attempts'} in the last ${ESTIMATE_WINDOW_DAYS} days`
            : `No attempts in the last ${ESTIMATE_WINDOW_DAYS} days`}
        </p>
      </div>
      {SKILL_SERIES.map((s) => {
        const v = e?.skills[s.key as Skill]
        return (
          <div key={s.key} className={`${card} p-5`}>
            <p className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900 dark:text-white" aria-label={`Estimated ${s.label} ${show(v)}`}>
              {show(v)}
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Estimated, 10–90</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden>
              <div className="h-full rounded-full" style={{ width: `${v == null ? 0 : ((v - 10) / 80) * 100}%`, background: s.color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TrendTable({ points }: { points: TrendPoint[] }) {
  const rows = points.filter((p) => SKILL_SERIES.some((s) => p.skills[s.key] != null))
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer rounded-lg text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-slate-200">
        Show as table
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">Estimated skill scores by day</caption>
          <thead className="text-xs text-slate-500 dark:text-slate-400">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">Date</th>
              {SKILL_SERIES.map((s) => (
                <th key={s.key} scope="col" className="py-2 pr-4 font-medium">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
            {rows.map((p) => (
              <tr key={p.date}>
                <th scope="row" className="py-1.5 pr-4 font-normal">{p.date}</th>
                {SKILL_SERIES.map((s) => (
                  <td key={s.key} className="py-1.5 pr-4">{show(p.skills[s.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

function Ready({ data, now }: { data: Data; now: number }) {
  return (
    <div className="space-y-6">
      <ScoreTiles data={data} />

      <Section
        title="Skill trend"
        aside={<p className="text-xs text-slate-400 dark:text-slate-500">{`Each day: the estimate over the ${ESTIMATE_WINDOW_DAYS} days before it`}</p>}
      >
        <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70" />}>
          <TrendChart points={data.trend} />
        </Suspense>
        <TrendTable points={data.trend} />
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Weakest question types" aside={<p className="text-xs text-slate-400 dark:text-slate-500">Average score, 2+ attempts</p>}>
          {data.weakest.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try a question type at least twice and your weakest ones will show up here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.weakest.map((w) => {
                const def = QUESTION_TYPES[w.type]
                return (
                  <li key={w.type} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <span className={`inline-flex h-9 min-w-12 items-center justify-center rounded-lg px-2 text-[11px] font-bold ring-1 ring-inset ${SECTION_ACCENTS[def.section]}`}>
                      {def.short}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{def.label}</p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden>
                          <div className="h-full rounded-full bg-indigo-500" style={{ width: `${w.avgPct}%` }} />
                        </div>
                        <span className="w-28 shrink-0 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {`${w.avgPct}% · ${w.count} attempts`}
                        </span>
                      </div>
                    </div>
                    <Link to={`/practice/${w.type}`} className={`${linkCls} shrink-0 px-1 text-sm`} aria-label={`Practise ${def.label}`}>
                      Practise
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>

        <Section title="Recent attempts" aside={<Link to="/practice" className={`${linkCls} text-sm`}>Practise more</Link>}>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recent.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{QUESTION_TYPES[a.type].label}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{when(a.createdAt, now)}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    a.mode === 'mock'
                      ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {a.mode === 'mock' ? 'Mock' : 'Practice'}
                </span>
                <span className="w-12 text-right text-sm font-semibold tabular-nums text-slate-900 dark:text-white">{`${pct(a)}%`}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <p className="text-xs leading-5 text-slate-400 dark:text-slate-500">
        Estimates put your practice scores on the 10–90 PTE scale, weighting each question type by the skills it tests.
        They are a guide to progress, not an official score. Speaking and writing use basic scoring unless an AI provider
        is set in Settings.
      </p>
    </div>
  )
}

export default function Dashboard() {
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [now] = useState(() => Date.now())

  useEffect(() => {
    let live = true
    listAttempts()
      .then((attempts) => live && setState({ kind: 'ready', data: buildDashboard(attempts, now) }))
      .catch(() => live && setState({ kind: 'error' })) // IndexedDB unavailable (e.g. private browsing)
    return () => {
      live = false
    }
  }, [now])

  const streak = state.kind === 'ready' ? state.data.streak : 0

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400">Your progress, from the attempts saved in this browser.</p>
        </div>
        {state.kind === 'ready' && state.data.total > 0 && (
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-sm font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
              <path d="M10.6 1.6c.3 2.6-.7 4-1.9 5.3C7.4 8.3 6 9.7 6 12.3A4 4 0 0 0 10 16.5a4.3 4.3 0 0 0 4.3-4.3c0-1.6-.6-2.7-1.4-3.7.1 1.3-.4 2.3-1.3 2.7.2-3.6-.5-7-1-9.6ZM4 12.4C4 16 6.8 19 10.3 19s6.2-3 6.2-6.6c0-4-2.8-6-4-7.6.1 1.7-.1 2.9-.6 3.7C11.6 5.6 11 3 9.7.8 9.5 5.3 4 7 4 12.4Z" />
            </svg>
            {streak === 1 ? '1-day streak' : `${streak}-day streak`}
          </p>
        )}
      </header>

      {state.kind === 'loading' && <Skeleton />}
      {state.kind === 'error' && (
        <Message
          title="Your progress can't be loaded"
          body="This browser is not letting Fluent90 store data on this device (private browsing can do this). Practice still works, but scores are not saved, so there is nothing to show here."
        >
          <Link to="/practice" className={primaryLink}>
            Go to practice
          </Link>
        </Message>
      )}
      {state.kind === 'ready' && state.data.total === 0 && (
        <Message
          title="No attempts yet"
          body="Answer a few questions and this page fills in: estimated scores for each skill, a trend over time, your weakest question types and your streak."
        >
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/practice" className={primaryLink}>
              Start practising
            </Link>
            <Link to="/mock" className={`${linkCls} inline-flex h-11 items-center px-3 text-sm`}>
              or take a mock test
            </Link>
          </div>
        </Message>
      )}
      {state.kind === 'ready' && state.data.total > 0 && <Ready data={state.data} now={now} />}
    </div>
  )
}
