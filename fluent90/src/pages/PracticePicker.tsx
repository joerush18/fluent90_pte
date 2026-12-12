import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTIONS, SECTION_ACCENTS } from '../domain/sections'
import type { QuestionTypeId } from '../domain/types'
import { getQuestions } from '../content'
import { isTypeReady } from '../questions/registry'
import { listAttempts } from '../storage/attempts'

type Stats = { best: number; average: number; count: number }

const TYPE_IDS = Object.keys(QUESTION_TYPES) as QuestionTypeId[]

async function loadStats(types: QuestionTypeId[]): Promise<Partial<Record<QuestionTypeId, Stats>>> {
  const out: Partial<Record<QuestionTypeId, Stats>> = {}
  await Promise.all(
    types.map(async (type) => {
      const ps = (await listAttempts({ type }))
        .filter((a) => !a.auto && a.result.max > 0)
        .map((a) => a.result.total / a.result.max)
      if (ps.length === 0) return
      out[type] = {
        best: Math.round(Math.max(...ps) * 100),
        average: Math.round((ps.reduce((s, p) => s + p, 0) / ps.length) * 100),
        count: ps.length,
      }
    }),
  )
  return out
}

function Card({ type, stats }: { type: QuestionTypeId; stats?: Stats }) {
  const def = QUESTION_TYPES[type]
  const ready = isTypeReady(type)
  const count = getQuestions(type).length
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-2 text-xs font-extrabold tracking-wide shadow-[2px_2px_0_#2D3748] dark:shadow-[2px_2px_0_#0B0F19] ${SECTION_ACCENTS[def.section]}`}
        >
          {def.short}
        </span>
        {ready ? (
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {count} {count === 1 ? 'question' : 'questions'}
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Not available
          </span>
        )}
      </div>
      <h3 className="mt-4 text-[15px] font-semibold leading-snug text-slate-900 dark:text-slate-50">{def.label}</h3>
      {stats && (
        <dl className="mt-4 flex gap-6 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Best</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">{`${stats.best}%`}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Average</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">{`${stats.average}%`}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Attempts</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">{stats.count}</dd>
          </div>
        </dl>
      )}
    </>
  )

  const shell = 'flex h-full flex-col p-5'
  return ready ? (
    <Link
      to={`/practice/${type}`}
      className={`${shell} clay-sm group motion-safe:transition motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
    >
      {body}
    </Link>
  ) : (
    <div aria-disabled="true" className={`${shell} rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 opacity-70 dark:border-slate-800 dark:bg-slate-900/20`}>
      {body}
    </div>
  )
}

export default function PracticePicker() {
  const [stats, setStats] = useState<Partial<Record<QuestionTypeId, Stats>>>({})
  const { hash } = useLocation()
  const [statsSettled, setStatsSettled] = useState(false)

  // Landing-page catalogue links arrive as /practice#section-<id>. Wait until the stats rows have
  // rendered, since they change card heights and would push the target after an early scroll.
  useEffect(() => {
    if (!hash || !statsSettled) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))?.closest('section')
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [hash, statsSettled])

  useEffect(() => {
    let live = true
    loadStats(TYPE_IDS.filter(isTypeReady))
      .then((s) => live && setStats(s))
      .catch(() => {}) // storage unavailable: show cards without stats
      .finally(() => live && setStatsSettled(true))
    return () => {
      live = false
    }
  }, [])

  return (
    <div className="mx-auto max-w-6xl space-y-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Practice</h1>
        <p className="max-w-2xl text-slate-600 dark:text-slate-400">
          Every PTE Academic question type. Open one to read what it tests and pick a question; you get a score straight away.
        </p>
      </header>

      {SECTIONS.map((section) => {
        const types = TYPE_IDS.filter((t) => QUESTION_TYPES[t].section === section.id)
        const headingId = `section-${section.id}`
        return (
          <section key={section.id} aria-labelledby={headingId} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={headingId} className="text-lg font-semibold text-slate-900 dark:text-white">
                {section.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{section.blurb}</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {types.map((t) => (
                <li key={t}>
                  <Card type={t} stats={stats[t]} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
