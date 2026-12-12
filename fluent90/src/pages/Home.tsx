import { Link } from 'react-router-dom'
import { getProvider } from '../ai/provider'
import { startTour } from '../components/onboarding/Tour'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { loadSettings } from '../storage/settings'

const TYPE_COUNT = Object.keys(QUESTION_TYPES).length

const ENTRIES = [
  {
    to: '/practice',
    title: 'Practice',
    body: `All ${TYPE_COUNT} question types, one at a time, with an instant score and the answer key or a model answer.`,
    icon: 'M4 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm1 4h10v2H5V7Zm0 4h6v2H5v-2Z',
    accent: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
  },
  {
    to: '/mock',
    title: 'Mock test',
    body: 'A full test or one part under real-exam rules: timed, no going back, and a score report at the end.',
    icon: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm1 4v3.6l2.7 2.7-1.4 1.4L9 10.4V6h2Z',
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
  },
  {
    to: '/dashboard',
    title: 'Dashboard',
    body: 'Estimated skill scores, your trend over 30 days, your weakest question types and your streak.',
    icon: 'M3 17V9h3v8H3Zm5 0V3h3v14H8Zm5 0v-6h3v6h-3Z',
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
]

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950'

export default function Home() {
  const settings = loadSettings()
  const active = settings.provider === 'none' ? 'basic scoring (no AI)' : getProvider(settings).label

  return (
    <div className="mx-auto max-w-5xl space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50 px-6 py-12 sm:px-12 sm:py-16 dark:border-slate-800 dark:from-indigo-500/10 dark:via-slate-900/40 dark:to-violet-500/10">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/20" />
        <p className="relative text-sm font-semibold text-indigo-600 dark:text-indigo-400">PTE Academic practice</p>
        <h1 className="relative mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-white">Fluent90</h1>
        <p className="relative mt-4 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
          {`Practise all ${TYPE_COUNT} PTE Academic question types in your browser, sit timed mock tests, and see where you stand. Free, no account. Writing, reading and listening answers stay in your browser; speaking answers are transcribed by your browser's speech service (in Chrome, Google's servers), and with an AI provider your answers go to that provider.`}
        </p>
        <div className="relative mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/practice"
            className={`inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 ${focusRing}`}
          >
            Start practising
          </Link>
          <Link
            to="/mock"
            className={`inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${focusRing}`}
          >
            Take a mock test
          </Link>
          <button
            type="button"
            onClick={startTour}
            className={`inline-flex h-11 items-center rounded-xl px-3 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white ${focusRing}`}
          >
            Take the tour
          </button>
        </div>
      </section>

      <section aria-labelledby="home-start" className="space-y-5">
        <h2 id="home-start" className="text-lg font-semibold text-slate-900 dark:text-white">
          Where to start
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {ENTRIES.map((e) => (
            <li key={e.to}>
              <Link
                to={e.to}
                className={`group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500/50 ${focusRing}`}
              >
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${e.accent}`}>
                  <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current" aria-hidden>
                    <path d={e.icon} />
                  </svg>
                </span>
                <h3 className="mt-5 text-base font-semibold text-slate-900 dark:text-white">{e.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{e.body}</p>
                <span aria-hidden className="mt-5 text-sm font-medium text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">
                  Open →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="home-scoring"
        className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
      >
        <div className="space-y-1.5">
          <h2 id="home-scoring" className="text-sm font-semibold text-slate-900 dark:text-white">
            How scoring works
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Reading and listening answers are scored exactly. Speaking and writing get a quick built-in estimate, or real
            feedback from an optional AI provider: Gemini, Groq (with Whisper) or Ollama on your own computer.
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Active: <span className="font-semibold">{active}</span>
          </p>
        </div>
        <Link
          to="/settings"
          className={`inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${focusRing}`}
        >
          Choose AI provider
        </Link>
      </section>
    </div>
  )
}
