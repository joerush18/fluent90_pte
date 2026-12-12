import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import { sessionAttempts } from '../components/exam/ScoreReport'
import { assembleMock } from '../mock/assemble'
import { MOCK_KINDS, blueprintFor, type MockKind } from '../mock/blueprint'
import { estimateScores } from '../mock/estimate'
import type { Attempt } from '../domain/types'
import { listAttempts } from '../storage/attempts'
import { getUnfinishedMockSession, listMockSessions, saveMockSession, type MockSession } from '../storage/mockSessions'

const BLURBS: Record<MockKind, string> = {
  full: 'All three parts in exam order, with an optional break after Reading. About 2 hours. Needs a microphone.',
  'speaking-writing': 'Speaking (35 minutes) then Summarize Written Text and Write Essay. Needs a microphone.',
  reading: '15 questions in 30 minutes.',
  listening: 'Summarize Spoken Text, then 15 questions in 43 minutes. Use headphones.',
}

const itemCount = (kind: MockKind) => blueprintFor(kind).reduce((n, b) => n + b.items.reduce((m, [, c]) => m + c, 0), 0)
const kindTitle = (kind: MockKind) => MOCK_KINDS.find((k) => k.kind === kind)!.title

type Past = { session: MockSession; overall: number }

export default function MockHome() {
  const navigate = useNavigate()
  const [unfinished, setUnfinished] = useState<MockSession>()
  const [past, setPast] = useState<Past[]>([])
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const [open, sessions, attempts] = await Promise.all([
          getUnfinishedMockSession(),
          listMockSessions(),
          listAttempts({ mode: 'mock' }),
        ])
        if (!live) return
        setUnfinished(open)
        setPast(
          sessions
            .filter((s) => s.finishedAt != null)
            .map((s) => ({ session: s, overall: estimateScores([...sessionAttempts(s, attempts).values()]).overall })),
        )
      } catch {
        /* storage unavailable: nothing to list */
      }
    })()
    return () => {
      live = false
    }
  }, [])

  async function start(kind: MockKind) {
    if (starting) return
    setStarting(true)
    setError(undefined)
    try {
      const seen = new Set((await listAttempts()).map((a: Attempt) => a.questionId))
      const { itemIds } = assembleMock(kind, seen)
      const session: MockSession = {
        id: crypto.randomUUID(),
        kind,
        itemIds,
        currentIndex: 0,
        startedAt: Date.now(),
        sectionDeadlines: {},
      }
      await saveMockSession(session)
      navigate(`/mock/${session.id}`)
    } catch {
      setError('The test could not be created on this device. Check that site storage is allowed, then try again.')
      setStarting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">Mock test</h1>
        <p className="max-w-2xl text-slate-500 dark:text-slate-400">
          Sit a timed test the way the real one runs: one question at a time, no going back, strict timers, and your
          scores only at the end.
        </p>
      </header>

      {unfinished && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{`${kindTitle(unfinished.kind)} in progress`}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {`Question ${Math.min(unfinished.currentIndex + 1, unfinished.itemIds.length)} of ${unfinished.itemIds.length}`}
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate(`/mock/${unfinished.id}`)}>
            Resume test
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        {MOCK_KINDS.map(({ kind, title }) => (
          <div
            key={kind}
            className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
              <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">{`${itemCount(kind)} questions`}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{BLURBS[kind]}</p>
            </div>
            <div>
              <Button variant={kind === 'full' ? 'primary' : 'secondary'} onClick={() => void start(kind)} disabled={starting}>
                {kind === 'full' ? 'Start full test' : `Start ${title}`}
              </Button>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Past reports</h2>
        {past.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Finished tests and their estimated scores appear here.</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/60">
            {past.map(({ session, overall }) => (
              <li key={session.id}>
                <Link
                  to={`/mock/${session.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800/60"
                >
                  <span>
                    <span className="block font-medium text-slate-900 dark:text-white">{kindTitle(session.kind)}</span>
                    <span className="block text-sm text-slate-500 dark:text-slate-400">
                      {new Date(session.finishedAt!).toLocaleString()}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xl font-semibold tabular-nums text-slate-900 dark:text-white">{overall}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">Overall</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
