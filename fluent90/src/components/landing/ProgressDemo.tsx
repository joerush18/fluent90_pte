import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Skill } from '../../domain/types'
import { SKILLS } from '../../mock/estimate'
import { buildDashboard } from '../../pages/Dashboard'
import { listAttempts } from '../../storage/attempts'
import { EXAMPLE_PROGRESS } from './landingContent'

type View =
  | { kind: 'loading' }
  | { kind: 'example' }
  | { kind: 'real'; overall: number; skills: Record<Skill, number | null>; streak: number }

const LABELS: Record<Skill, string> = { speaking: 'Speaking', writing: 'Writing', reading: 'Reading', listening: 'Listening' }
const BAR: Record<Skill, string> = {
  speaking: 'bg-indigo-500',
  writing: 'bg-mint',
  reading: 'bg-lemon',
  listening: 'bg-pink-pastel',
}

/** 10–90 → 0–100% of the bar. */
const fill = (v: number | null) => (v == null ? 0 : Math.max(0, Math.min(100, ((v - 10) / 80) * 100)))

function Ring({ value, small = false }: { value: number; small?: boolean }) {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className={`relative shrink-0 ${small ? 'h-24 w-24' : 'h-36 w-36'}`} role="img" aria-label={`Overall estimate ${value} of 90`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} strokeWidth="12" className="fill-none stroke-slate-200 dark:stroke-slate-800" />
        <circle
          cx="60"
          cy="60"
          r={r}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - fill(value) / 100)}
          className="fill-none stroke-indigo-600 motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000"
        />
      </svg>
      <span aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display font-bold tabular-nums ${small ? 'text-2xl' : 'text-4xl'} text-slate-900 dark:text-white`}>{value}</span>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">of 90</span>
      </span>
    </div>
  )
}

/** compact: hero card — ring, speaking and reading bars, and a link back into practice. */
export default function ProgressDemo({ compact = false }: { compact?: boolean }) {
  const [view, setView] = useState<View>({ kind: 'loading' })
  const [shown, setShown] = useState(false)

  useEffect(() => {
    let live = true
    listAttempts()
      .then((attempts) => {
        if (!live) return
        const d = buildDashboard(attempts, Date.now())
        setView(d.estimate ? { kind: 'real', overall: d.estimate.overall, skills: d.estimate.skills, streak: d.streak } : { kind: 'example' })
      })
      .catch(() => live && setView({ kind: 'example' }))
    return () => {
      live = false
    }
  }, [])

  // Animate bars in once, after the first paint (no-op under reduced motion: classes are motion-safe).
  useEffect(() => {
    if (view.kind === 'loading') return
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [view.kind])

  if (view.kind === 'loading')
    return <div className={`clay ${compact ? 'h-60' : 'h-72'} motion-safe:animate-pulse`} aria-busy="true" aria-label="Loading progress" />

  const data = view.kind === 'real' ? view : EXAMPLE_PROGRESS
  const skills: Record<Skill, number | null> = data.skills

  const bars = compact ? (['speaking', 'reading'] as Skill[]) : SKILLS
  const bar = (s: Skill) => (
    <li key={s}>
      <div className="flex items-baseline justify-between text-sm font-bold text-slate-700 dark:text-slate-200">
        <span>{LABELS[s]}</span>
        <span className="tabular-nums">{skills[s] ?? '—'}</span>
      </div>
      <div className="clay-inset mt-1.5 h-4 overflow-hidden">
        <div
          className={`h-full ${skills[s] != null ? 'border-r-[3px] border-ink' : ''} ${BAR[s]} motion-safe:transition-[width] motion-safe:duration-700 motion-safe:ease-out`}
          style={{ width: `${shown ? fill(skills[s]) : 0}%` }}
        />
      </div>
    </li>
  )

  if (compact)
    return (
      <div className="clay p-5 sm:p-6">
        <div className="flex items-center gap-5">
          <Ring value={data.overall} small />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold text-slate-900 dark:text-white">Your progress</p>
            {view.kind === 'example' && (
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Example — yours appears after your first answer</p>
            )}
            <ul className="mt-2 space-y-2">{bars.map(bar)}</ul>
          </div>
        </div>
        <Link to="/practice" className="clay-btn clay-btn-primary mt-5 w-full">
          Continue practising
        </Link>
      </div>
    )

  return (
    <div className="clay p-6 sm:p-8">
      {view.kind === 'example' && (
        <p className="clay-chip mb-6 text-slate-700 dark:text-slate-200">
          Example progress — yours appears after your first answer
        </p>
      )}
      <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center">
        <Ring value={data.overall} />
        <ul className="w-full flex-1 space-y-4">{bars.map(bar)}</ul>
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <svg viewBox="0 0 20 20" className="h-5 w-5 fill-indigo-600 dark:fill-indigo-400" aria-hidden>
          <path d="M11.3 1.5c.4 3-1.6 4.4-2.9 6.1-1 1.3-1.6 2.5-1.3 4.1-1.1-.6-1.8-1.7-1.9-3C3.7 10.2 3 12 3 13.6 3 17 6.1 19 10 19s7-2.3 7-6.1c0-4.8-3.5-8.4-5.7-11.4Z" />
        </svg>
        {data.streak === 0 ? 'Practise today to start a streak' : data.streak === 1 ? '1-day streak' : `${data.streak}-day streak`}
      </p>
    </div>
  )
}
