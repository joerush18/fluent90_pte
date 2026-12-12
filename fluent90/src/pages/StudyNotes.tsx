import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import ExternalLink from '../components/ui/ExternalLink'
import { STUDY_NOTES } from '../content/studyNotes'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTION_ACCENTS, SECTION_TITLES } from '../domain/sections'
import type { QuestionTypeId } from '../domain/types'
import { practicePath } from './PracticeRunner'

const TYPE_IDS = Object.keys(QUESTION_TYPES) as QuestionTypeId[]
const SKILL_NAMES = { speaking: 'Speaking', writing: 'Writing', reading: 'Reading', listening: 'Listening' } as const

const backCls =
  'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-white'
const navCls =
  'clay-sm flex min-h-[56px] flex-1 items-center px-4 py-3 text-sm font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-white'

function Back() {
  return (
    <Link to="/study" className={backCls}>
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
        <path d="M12.6 4.6 7.2 10l5.4 5.4-1.4 1.4L4.4 10l6.8-6.8z" />
      </svg>
      All study notes
    </Link>
  )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      <div className="space-y-2 text-slate-700 dark:text-slate-300">{children}</div>
    </section>
  )
}

export default function StudyNotes() {
  const { typeId } = useParams()
  if (!typeId || !Object.hasOwn(STUDY_NOTES, typeId)) {
    return (
      <div className="mx-auto max-w-xl space-y-6 py-12 text-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Study notes not found</h1>
        <p className="text-slate-600 dark:text-slate-400">There are no notes for that question type.</p>
        <Back />
      </div>
    )
  }
  const type = typeId as QuestionTypeId
  const def = QUESTION_TYPES[type]
  const note = STUDY_NOTES[type]
  const i = TYPE_IDS.indexOf(type)
  const prev = TYPE_IDS[i - 1]
  const next = TYPE_IDS[i + 1]
  const skills = (Object.keys(def.skills) as (keyof typeof SKILL_NAMES)[]).map((s) => SKILL_NAMES[s])

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-4">
        <Back />
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className={`inline-flex h-12 min-w-12 items-center justify-center rounded-xl px-2 text-sm font-extrabold tracking-wide shadow-[2px_2px_0_#2D3748] dark:shadow-[2px_2px_0_#0B0F19] ${SECTION_ACCENTS[def.section]}`}
          >
            {def.short}
          </span>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">{SECTION_TITLES[def.section]}</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{def.label}</h1>
          </div>
        </div>
        <Link to={practicePath(type)} className="clay-btn clay-btn-primary min-h-[48px] w-fit px-5 text-sm">
          Practise this
        </Link>
      </header>

      <div className="clay space-y-8 p-6 sm:p-8">
        <Part title="What it tests">
          <p>{note.tests}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{`Counts towards: ${skills.join(', ')}.`}</p>
        </Part>
        {note.timing && (
          <Part title="Timing">
            <p>{note.timing}</p>
          </Part>
        )}
        <Part title="How it is scored">
          <ul className="list-disc space-y-1 pl-5">
            {note.scoring.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Part>
        <Part title="Method">
          <ol className="list-decimal space-y-1 pl-5">
            {note.method.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </Part>
        <Part title="Common mistakes">
          <ul className="list-disc space-y-1 pl-5">
            {note.mistakes.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Part>
        <Part title="Worked example">
          <p>{note.example.walkthrough}</p>
          <Link
            to={practicePath(type, note.example.questionId)}
            className="inline-flex min-h-[44px] items-center text-sm font-bold text-indigo-700 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300"
          >
            Try this question
          </Link>
        </Part>
        <Part title="Official resources">
          <ul className="space-y-1">
            {note.links.map((l) => (
              <li key={l.url}>
                <ExternalLink href={l.url}>{l.label}</ExternalLink>
              </li>
            ))}
          </ul>
        </Part>
      </div>

      <nav aria-label="Other question types" className="flex flex-col gap-3 sm:flex-row">
        {prev && (
          <Link to={`/study/${prev}`} className={navCls}>
            {`Previous: ${QUESTION_TYPES[prev].label}`}
          </Link>
        )}
        {next && (
          <Link to={`/study/${next}`} className={`${navCls} sm:justify-end sm:text-right`}>
            {`Next: ${QUESTION_TYPES[next].label}`}
          </Link>
        )}
      </nav>
    </article>
  )
}
