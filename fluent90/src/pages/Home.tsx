import { Link } from 'react-router-dom'
import { getProvider } from '../ai/provider'
import ProgressDemo from '../components/landing/ProgressDemo'
import { TESTIMONIAL_LABEL, TESTIMONIALS } from '../components/landing/landingContent'
import { startTour } from '../components/onboarding/Tour'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTIONS } from '../domain/sections'
import type { QuestionTypeId, Section } from '../domain/types'
import { loadSettings } from '../storage/settings'

const TYPE_IDS = Object.keys(QUESTION_TYPES) as QuestionTypeId[]
const TYPE_COUNT = TYPE_IDS.length

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-offset-slate-950'

/** Card colour and icon per test part. Literal classes so Tailwind keeps them. */
const PART_STYLE: Record<Section, { tile: string; icon: string }> = {
  'speaking-writing': {
    tile: 'bg-coral-400',
    icon: 'M10 2a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Zm-6 8h2a4 4 0 0 0 8 0h2a6 6 0 0 1-5 5.9V18H9v-2.1A6 6 0 0 1 4 10Z',
  },
  reading: {
    tile: 'bg-sky-clay',
    icon: 'M2 4.5C4.5 3.5 7 3.6 9 5v11c-2-1.4-4.5-1.5-7-.5v-11Zm16 0v11c-2.5-1-5-.9-7 .5V5c2-1.4 4.5-1.5 7-.5Z',
  },
  listening: {
    tile: 'bg-leaf',
    icon: 'M10 2a7 7 0 0 0-7 7v5a3 3 0 0 0 3 3h1v-7H5V9a5 5 0 0 1 10 0v1h-2v7h1a3 3 0 0 0 3-3V9a7 7 0 0 0-7-7Z',
  },
}

function SectionHeading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="space-y-2 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{eyebrow}</p>
      <h2 id={id} className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        {title}
      </h2>
    </div>
  )
}

export default function Home() {
  const settings = loadSettings()
  const active = settings.provider === 'none' ? 'basic scoring (no AI)' : getProvider(settings).label

  return (
    <div className="mx-auto max-w-5xl space-y-20 pb-8">
      {/* Hero */}
      <section className="clay relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sun/50 motion-safe:animate-float" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-sky-clay/30 motion-safe:animate-float [animation-delay:-3s]" />
        <div aria-hidden className="pointer-events-none absolute -left-10 bottom-6 h-24 w-24 rounded-full bg-coral-300/40 motion-safe:animate-float [animation-delay:-5s]" />
        <p className="clay-chip relative text-indigo-700 dark:text-indigo-300">PTE Academic practice</p>
        <h1 className="relative mt-5 text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl dark:text-white">Fluent90</h1>
        <p className="relative mt-3 font-display text-2xl font-semibold text-slate-700 sm:text-3xl dark:text-slate-200">
          Practice that feels like play.
        </p>
        <p className="relative mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
          {`Practise all ${TYPE_COUNT} PTE Academic question types in your browser, sit timed mock tests, and see where you stand. Free, no account. Writing, reading and listening answers stay in your browser; speaking answers are transcribed by your browser's speech service (in Chrome, Google's servers), and with an AI provider your answers go to that provider.`}
        </p>
        <div className="relative mt-8 flex flex-wrap items-center gap-4">
          <Link to="/practice" className="clay-btn clay-btn-coral">
            Start practising free
          </Link>
          <Link to="/mock" className="clay-btn clay-btn-ghost">
            Take a mock test
          </Link>
          <button
            type="button"
            onClick={startTour}
            className={`inline-flex h-11 items-center rounded-full px-3 text-sm font-bold text-slate-600 underline-offset-4 hover:underline dark:text-slate-300 ${focusRing}`}
          >
            Take the tour
          </button>
        </div>
      </section>

      {/* Course catalogue */}
      <section aria-labelledby="home-catalogue" className="space-y-8">
        <SectionHeading id="home-catalogue" eyebrow="The course" title="Explore the course" />
        <ul className="grid gap-6 md:grid-cols-3">
          {SECTIONS.map((s) => {
            const types = TYPE_IDS.filter((t) => QUESTION_TYPES[t].section === s.id)
            const style = PART_STYLE[s.id]
            return (
              <li key={s.id}>
                <Link
                  to={`/practice#section-${s.id}`}
                  className={`clay group flex h-full flex-col p-6 motion-safe:hover:-translate-y-1 ${focusRing}`}
                >
                  <span className={`clay-sm !border-0 inline-flex h-12 w-12 items-center justify-center ${style.tile}`}>
                    <svg viewBox="0 0 20 20" className="h-6 w-6 fill-ink" aria-hidden>
                      <path d={style.icon} />
                    </svg>
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{s.blurb}</p>
                  <p className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">{`${types.length} question types`}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {types.slice(0, 3).map((t) => (
                      <li key={t} className="clay-chip text-slate-700 dark:text-slate-200">
                        {QUESTION_TYPES[t].label}
                      </li>
                    ))}
                  </ul>
                  <span aria-hidden className="mt-auto pt-5 text-sm font-bold text-indigo-600 motion-safe:transition group-hover:translate-x-1 dark:text-indigo-400">
                    Start this part →
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Progress demo */}
      <section aria-labelledby="home-progress" className="grid items-center gap-10 md:grid-cols-2">
        <div className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Progress</p>
          <h2 id="home-progress" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Track your progress
          </h2>
          <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">
            Every answer feeds an estimated 10–90 score for each skill, a 30-day trend and a streak, so you always know what to
            practise next.
          </p>
          <Link to="/dashboard" className={`inline-flex h-11 items-center rounded-full text-sm font-bold text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400 ${focusRing}`}>
            Open your dashboard →
          </Link>
        </div>
        <ProgressDemo />
      </section>

      {/* Testimonials */}
      <section aria-labelledby="home-testimonials" className="space-y-8">
        <SectionHeading id="home-testimonials" eyebrow="Learners" title="What practice feels like" />
        <p className="text-center text-sm font-semibold text-slate-500 dark:text-slate-400">{TESTIMONIAL_LABEL}</p>
        <ul className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <li key={t.initials}>
              <figure className="clay flex h-full flex-col p-6">
                <svg viewBox="0 0 24 24" className="h-7 w-7 fill-coral-300" aria-hidden>
                  <path d="M9.5 6C6.5 7.2 4.8 9.6 4.8 13v5h6v-6H8c.1-2 1.1-3.3 3-4.1L9.5 6Zm9 0c-3 1.2-4.7 3.6-4.7 7v5h6v-6H17c.1-2 1.1-3.3 3-4.1L18.5 6Z" />
                </svg>
                <blockquote className="mt-3 flex-1 text-base leading-7 text-slate-700 dark:text-slate-200">{t.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-bold text-ink ${['bg-sun', 'bg-sky-clay', 'bg-leaf'][i % 3]}`}
                  >
                    {t.initials}
                  </span>
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      {/* Enrolment CTA */}
      <section aria-labelledby="home-enrol" className="clay-sm clay-band-sun !border-0 relative overflow-hidden !bg-sun px-6 py-12 text-center sm:px-12">
        <div aria-hidden className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-white/30" />
        <div aria-hidden className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-coral-400/30" />
        <h2 id="home-enrol" className="relative text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Start your PTE practice today
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-lg text-ink/80">
          {`${TYPE_COUNT} question types, timed mock tests and instant feedback, ready when you are.`}
        </p>
        <div className="relative mt-7 flex justify-center">
          <Link to="/practice" className="clay-btn clay-btn-coral">
            Start practising free
          </Link>
        </div>
        <p className="relative mt-4 text-sm font-semibold text-ink/80">No account. Your progress stays in this browser.</p>
      </section>

      {/* How scoring works */}
      <section aria-labelledby="home-scoring" className="clay flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <h2 id="home-scoring" className="text-lg font-bold text-slate-900 dark:text-white">
            How scoring works
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Reading and listening answers are scored exactly. Speaking and writing get a quick built-in estimate, or real
            feedback from an optional AI provider: Gemini, Groq (with Whisper) or Ollama on your own computer.
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Active: <span className="font-bold">{active}</span>
          </p>
        </div>
        <Link to="/settings" className="clay-btn clay-btn-ghost shrink-0 text-sm">
          Choose AI provider
        </Link>
      </section>

      <footer className="border-t-2 border-dashed border-slate-200 pt-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Fluent90 is an independent practice tool, not affiliated with Pearson. PTE Academic is a trademark of its owner.
      </footer>
    </div>
  )
}
