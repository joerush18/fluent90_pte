import { Link } from 'react-router-dom'
import ExternalLink from '../components/ui/ExternalLink'
import { OFFICIAL_RESOURCES, STUDY_NOTES } from '../content/studyNotes'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTIONS, SECTION_ACCENTS } from '../domain/sections'
import type { QuestionTypeId } from '../domain/types'

const TYPE_IDS = Object.keys(QUESTION_TYPES) as QuestionTypeId[]

export default function StudyOverview() {
  return (
    <div className="mx-auto max-w-6xl space-y-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Study</h1>
        <p className="max-w-2xl text-slate-600 dark:text-slate-400">
          Plain-English notes on every PTE Academic question type: what it tests, how it is scored and a method to follow. Timings
          and scoring rules come from Pearson's public test pages.
        </p>
      </header>

      {SECTIONS.map((section) => (
        <section key={section.id} aria-labelledby={`study-${section.id}`} className="space-y-4">
          <h2 id={`study-${section.id}`} className="text-lg font-semibold text-slate-900 dark:text-white">
            {section.title}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TYPE_IDS.filter((t) => QUESTION_TYPES[t].section === section.id).map((t) => (
              <li key={t}>
                <Link
                  to={`/study/${t}`}
                  className="clay-sm flex h-full flex-col gap-3 p-5 motion-safe:transition motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <span
                    aria-hidden
                    className={`inline-flex h-10 w-fit min-w-10 items-center justify-center rounded-xl px-2 text-xs font-extrabold tracking-wide shadow-[2px_2px_0_#2D3748] dark:shadow-[2px_2px_0_#0B0F19] ${SECTION_ACCENTS[section.id]}`}
                  >
                    {QUESTION_TYPES[t].short}
                  </span>
                  <span className="text-[15px] font-semibold leading-snug text-slate-900 dark:text-slate-50">{QUESTION_TYPES[t].label}</span>
                  <span className="text-sm text-slate-600 dark:text-slate-400">{STUDY_NOTES[t].tests}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="official" className="clay-band space-y-4 rounded-3xl p-6 sm:p-8">
        <h2 id="official" className="text-lg font-semibold text-slate-900 dark:text-white">
          Official resources
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Free and paid material from Pearson, the maker of PTE Academic.</p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {OFFICIAL_RESOURCES.map((r) => (
            <li key={r.url} className="clay-sm p-5">
              <ExternalLink href={r.url}>{r.label}</ExternalLink>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{r.blurb}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
