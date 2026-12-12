import { Link } from 'react-router-dom'
import { getQuestion } from '../../content'
import { QUESTION_TYPES } from '../../domain/questionTypes'
import { SECTIONS } from '../../domain/sections'
import type { Attempt, Skill } from '../../domain/types'
import { ENABLING, SKILLS, estimateScores } from '../../mock/estimate'
import { MOCK_KINDS } from '../../mock/blueprint'
import type { MockSession } from '../../storage/mockSessions'

const SKILL_LABELS: Record<Skill, string> = {
  speaking: 'Speaking',
  writing: 'Writing',
  reading: 'Reading',
  listening: 'Listening',
}

/** The latest attempt per question of this session, in test order. */
export function sessionAttempts(session: MockSession, attempts: Attempt[]): Map<string, Attempt> {
  const byQ = new Map<string, Attempt>()
  for (const a of attempts) {
    if (a.mockSessionId !== session.id) continue
    const prev = byQ.get(a.questionId)
    if (!prev || a.createdAt >= prev.createdAt) byQ.set(a.questionId, a)
  }
  return byQ
}

function duration(ms: number): string {
  const min = Math.round(ms / 60_000)
  if (min < 1) return 'under a minute'
  const h = Math.floor(min / 60)
  return h ? `${h} h ${min % 60} min` : `${min} min`
}

function Bar({ label, value }: { label: string; value: number | null }) {
  const pct = value == null ? 0 : ((value - 10) / 80) * 100
  return (
    <div className="grid grid-cols-[9rem_1fr_3rem] items-center gap-3 text-sm">
      <span className="text-slate-700">{label}</span>
      <div className="h-3 rounded bg-slate-200" aria-hidden>
        {value != null && <div className="h-3 rounded bg-sky-700" style={{ width: `${pct}%` }} />}
      </div>
      <span className="text-right font-semibold tabular-nums">{value ?? '—'}</span>
    </div>
  )
}

export default function ScoreReport({ session, attempts }: { session: MockSession; attempts: Attempt[] }) {
  const mine = sessionAttempts(session, attempts)
  const est = estimateScores([...mine.values()])
  const kindTitle = MOCK_KINDS.find((k) => k.kind === session.kind)?.title ?? 'Mock test'
  const rows = session.itemIds.map((id, i) => ({ i, q: getQuestion(id), a: mine.get(id) }))

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Score report</h1>
        <p className="text-sm text-slate-600">
          {kindTitle}
          {session.finishedAt ? ` · ${new Date(session.finishedAt).toLocaleString()}` : ''}
          {session.finishedAt ? ` · time taken ${duration(session.finishedAt - session.startedAt)}` : ''}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-8">
        <div role="group" aria-label="Overall score" className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-8 border-sky-700">
          <span className="text-4xl font-bold tabular-nums">{est.overall}</span>
          <span className="text-xs text-slate-500">Overall</span>
        </div>
        <div className="min-w-64 flex-1 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Communicative skills</h2>
          {SKILLS.map((s) => (
            <Bar key={s} label={SKILL_LABELS[s]} value={est.skills[s]} />
          ))}
        </div>
      </div>
      {SKILLS.some((s) => est.skills[s] == null) && (
        <p className="text-sm text-slate-600">“—” means this test had no questions for that skill; the overall is the mean of the others.</p>
      )}

      {Object.keys(est.enabling).length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Enabling skills</h2>
          {ENABLING.filter((e) => est.enabling[e.key] != null).map((e) => (
            <Bar key={e.key} label={e.label} value={est.enabling[e.key]} />
          ))}
        </section>
      )}

      {SECTIONS.map((sec) => {
        const items = rows.filter((r) => r.q && QUESTION_TYPES[r.q.type].section === sec.id)
        if (items.length === 0) return null
        return (
          <section key={sec.id} className="space-y-3">
            <h2 className="text-lg font-semibold">{sec.title}</h2>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-300 text-left text-slate-500">
                  <th className="py-2 pr-3 font-medium">#</th>
                  <th className="py-2 pr-3 font-medium">Question type</th>
                  <th className="py-2 text-right font-medium">Your score</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ i, q, a }) => (
                  <tr key={i} className="border-b border-slate-200">
                    <td className="py-2 pr-3 tabular-nums text-slate-500">{i + 1}</td>
                    <td className="py-2 pr-3">
                      {QUESTION_TYPES[q!.type].label}
                      {a?.result.notice && <span className="block text-xs text-amber-800">{a.result.notice}</span>}
                    </td>
                    <td className="py-2 text-right tabular-nums">{a ? `${a.result.total}/${a.result.max}` : 'Not scored'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      })}

      <p className="rounded border border-slate-300 bg-slate-50 p-4 text-sm text-slate-700">
        Estimated score — Fluent90 is not affiliated with Pearson; real PTE scores may differ.
      </p>

      <div className="flex flex-wrap gap-4">
        <Link to="/mock" className="rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
          Back to mock tests
        </Link>
        <Link to="/dashboard" className="rounded border border-sky-700 bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}
