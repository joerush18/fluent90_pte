import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import BreakScreen from '../components/exam/BreakScreen'
import ExamShell, { type ExamNext } from '../components/exam/ExamShell'
import MicCheck from '../components/exam/MicCheck'
import PersonalIntro from '../components/exam/PersonalIntro'
import ScoreReport from '../components/exam/ScoreReport'
import SectionIntro from '../components/exam/SectionIntro'
import { getQuestion } from '../content'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTION_TITLES } from '../domain/sections'
import type { Attempt, Question, ScoreResult } from '../domain/types'
import { blockOf, needsMicrophone, sectionOf } from '../mock/blueprint'
import { QUESTION_VIEWS } from '../questions/registry'
import { EMPTY_SPEAKING_RESPONSE } from '../scoring/basicSpeaking'
import { scoreAttempt } from '../scoring/scoreAttempt'
import { listAttempts, saveAttempt, saveRecording } from '../storage/attempts'
import { getMockSession, saveMockSession, type MockSession } from '../storage/mockSessions'
import { loadSettings } from '../storage/settings'

/** How long "Completed" shows after a question submits itself (its own timer, or speaking stopped). */
const COMPLETED_MS = 1500
/** If a view does not answer the submit signal in time, the item is recorded empty. */
const SIGNAL_FALLBACK_MS = 4000
const TICK_MS = 250

type Stage =
  | { name: 'loading' }
  | { name: 'missing' }
  | { name: 'mic' }
  | { name: 'intro' }
  | { name: 'resume' }
  | { name: 'section'; index: number }
  | { name: 'break'; index: number }
  | { name: 'item'; index: number }
  | { name: 'scoring' }
  | { name: 'report' }

/** What an unanswered item is scored as. */
function emptyResponse(q: Question): unknown {
  const scoring = QUESTION_TYPES[q.type].scoring
  if (scoring === 'speaking') return EMPTY_SPEAKING_RESPONSE
  if (scoring === 'writing' || q.type === 'write-from-dictation') return ''
  return []
}

const failedResult = (): ScoreResult => ({
  method: 'basic',
  criteria: [],
  total: 0,
  max: 1,
  notice: 'This answer could not be scored, so it counts as 0.',
})

/**
 * Seconds left until `deadline`, computed from Date.now() on every tick (no drift, and a
 * refresh continues the real remaining time). Calls `onExpire` once per deadline.
 */
function useDeadline(deadline: number | undefined, onExpire: () => void): number | null {
  const [left, setLeft] = useState<number | null>(null)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire
  useEffect(() => {
    if (deadline == null) {
      setLeft(null)
      return
    }
    let fired = false
    const tick = () => {
      const ms = deadline - Date.now()
      setLeft(Math.max(0, ms / 1000))
      if (ms <= 0 && !fired) {
        fired = true
        clearInterval(id)
        onExpireRef.current()
      }
    }
    const id = setInterval(tick, TICK_MS)
    tick()
    return () => clearInterval(id)
  }, [deadline])
  return left
}

export default function MockExam() {
  const { sessionId } = useParams()
  // A new id means a new test: start from scratch.
  return <Exam key={sessionId} id={sessionId ?? ''} />
}

function Exam({ id }: { id: string }) {
  const [session, setSession] = useState<MockSession>()
  const sessionRef = useRef<MockSession>()
  const [stage, setStageState] = useState<Stage>({ name: 'loading' })
  const stageRef = useRef<Stage>(stage)
  const setStage = useCallback((s: Stage) => {
    stageRef.current = s
    setStageState(s)
  }, [])
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const questions = useMemo(() => session?.itemIds.map((qid) => getQuestion(qid)) ?? [], [session?.itemIds])
  const questionsRef = useRef<Question[]>([])
  questionsRef.current = questions.filter((q): q is Question => q != null)
  const total = questions.length

  /* ---------- per-item state ---------- */
  const [signal, setSignal] = useState(0)
  const [locked, setLocked] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const submittedIndex = useRef(-1) // the item whose answer has been recorded
  const leftIndex = useRef(-1) // the item the exam has moved on from
  const nextRequested = useRef(false)
  const expired = useRef(false)
  const completedTimer = useRef<ReturnType<typeof setTimeout>>()
  const fallbackTimer = useRef<ReturnType<typeof setTimeout>>()
  const clearItemTimers = () => {
    clearTimeout(completedTimer.current)
    clearTimeout(fallbackTimer.current)
  }
  useEffect(() => clearItemTimers, [])

  /* ---------- scoring in the background ---------- */
  const pending = useRef(new Set<Promise<void>>())
  const scored = useRef(new Map<string, Attempt>())

  function record(q: Question, response: unknown, recording?: Blob) {
    const settings = loadSettings()
    const p = (async () => {
      let result: ScoreResult
      try {
        result = await scoreAttempt(q, response, settings, { audio: recording })
      } catch {
        result = failedResult()
      }
      const attempt: Attempt = {
        id: crypto.randomUUID(),
        questionId: q.id,
        type: q.type,
        mode: 'mock',
        mockSessionId: id,
        response,
        result,
        provider: settings.provider,
        createdAt: Date.now(),
      }
      scored.current.set(q.id, attempt)
      try {
        await saveAttempt(attempt)
        if (recording) await saveRecording(attempt.id, recording).catch(() => {})
      } catch {
        /* the report still has it from memory */
      }
    })()
    pending.current.add(p)
    void p.finally(() => pending.current.delete(p))
  }

  /* ---------- session ---------- */
  async function persist(s: MockSession) {
    sessionRef.current = s
    if (alive.current) setSession(s)
    try {
      await saveMockSession(s)
    } catch {
      /* resume will not work, but the test goes on */
    }
  }

  async function showReport() {
    const stored = await listAttempts({ mode: 'mock' }).catch(() => [] as Attempt[])
    const ids = new Set(stored.map((a) => a.id))
    const merged = [...stored.filter((a) => a.mockSessionId === id), ...[...scored.current.values()].filter((a) => !ids.has(a.id))]
    if (!alive.current) return
    setAttempts(merged)
    setStage({ name: 'report' })
  }

  async function finish() {
    setStage({ name: 'scoring' })
    await persist({ ...sessionRef.current!, finishedAt: Date.now() })
    await Promise.allSettled([...pending.current])
    await showReport()
  }

  useEffect(() => {
    let live = true
    getMockSession(id)
      .then((s) => {
        if (!live) return
        if (!s || s.itemIds.some((qid) => !getQuestion(qid))) return setStage({ name: 'missing' })
        sessionRef.current = s
        setSession(s)
        if (s.finishedAt != null) void showReport()
        else setStage({ name: s.begun ? 'resume' : 'mic' })
      })
      .catch(() => live && setStage({ name: 'missing' }))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  /* ---------- moving through the test ---------- */
  const qAt = (i: number) => questionsRef.current[i]
  const isSectionStart = (i: number) => i === 0 || sectionOf(qAt(i - 1).type) !== sectionOf(qAt(i).type)
  /** First index after the block (timed stretch) that item i belongs to. */
  function blockEnd(i: number) {
    const b = blockOf(qAt(i).type)
    let j = i
    while (j < questionsRef.current.length && blockOf(qAt(j).type) === b) j++
    return j
  }

  /** Saves the position, then shows what comes at `next` (break, section intro, question or report). */
  async function goTo(next: number) {
    clearItemTimers()
    await persist({ ...sessionRef.current!, currentIndex: next })
    if (!alive.current) return
    const n = questionsRef.current.length
    if (next >= n) return finish()
    if (isSectionStart(next)) {
      const prev = next > 0 ? qAt(next - 1) : undefined
      const afterReading = prev && sectionOf(prev.type) === 'reading'
      setStage({ name: sessionRef.current!.kind === 'full' && afterReading ? 'break' : 'section', index: next })
      return
    }
    await startItem(next)
  }

  /** Records items [from, end) as unanswered and moves to `end`. */
  async function expire(from: number, end: number) {
    for (let j = from; j < end; j++) record(qAt(j), emptyResponse(qAt(j)))
    await goTo(end)
  }

  async function startItem(i: number) {
    const b = blockOf(qAt(i).type)
    if (b.timeLimitSec) {
      let s = sessionRef.current!
      let deadline = s.sectionDeadlines[b.section]
      if (deadline == null) {
        deadline = Date.now() + b.timeLimitSec * 1000
        s = { ...s, sectionDeadlines: { ...s.sectionDeadlines, [b.section]: deadline } }
        await persist(s)
      }
      if (Date.now() >= deadline) return expire(i, blockEnd(i))
    }
    if (!alive.current) return
    clearItemTimers()
    nextRequested.current = false
    expired.current = false
    setLocked(false)
    setCompleted(false)
    setStage({ name: 'item', index: i })
  }

  /** Leaves item i once: to the next item, or past its timed block when time is up. */
  function leave(i: number, timeUp: boolean) {
    if (leftIndex.current === i) return
    leftIndex.current = i
    clearItemTimers()
    if (timeUp) void expire(i + 1, blockEnd(i))
    else void goTo(i + 1)
  }

  function onItemSubmit(i: number, response: unknown, recording?: Blob) {
    const st = stageRef.current
    if (submittedIndex.current === i || st.name !== 'item' || st.index !== i) return
    submittedIndex.current = i
    clearTimeout(fallbackTimer.current)
    record(qAt(i), response, recording)
    setLocked(true)
    if (expired.current) return leave(i, true)
    if (nextRequested.current) return leave(i, false)
    // The question ended itself (its own timer, or speaking stopped): a short "Completed", then on.
    setCompleted(true)
    completedTimer.current = setTimeout(() => leave(i, false), COMPLETED_MS)
  }

  /** Next (confirmed) or time-out: ask the view to submit what it has, with an empty fallback. */
  function requestSubmit(i: number) {
    setSignal((n) => n + 1)
    clearTimeout(fallbackTimer.current)
    fallbackTimer.current = setTimeout(() => onItemSubmit(i, emptyResponse(qAt(i))), SIGNAL_FALLBACK_MS)
  }

  function onNextItem(i: number) {
    if (submittedIndex.current === i) return leave(i, false)
    nextRequested.current = true
    requestSubmit(i)
  }

  function onSectionTimeout() {
    const st = stageRef.current
    if (st.name !== 'item') return
    if (submittedIndex.current === st.index) return leave(st.index, true)
    expired.current = true
    requestSubmit(st.index)
  }

  async function begin() {
    await persist({ ...sessionRef.current!, begun: true, startedAt: Date.now() })
    await goTo(0)
  }

  async function resume() {
    const i = sessionRef.current!.currentIndex
    if (i >= questionsRef.current.length) return finish()
    const started = sessionRef.current!.sectionDeadlines[sectionOf(qAt(i).type)] != null
    if (isSectionStart(i) && !started) setStage({ name: 'section', index: i })
    else await startItem(i)
  }

  /* ---------- clock and leave warning ---------- */
  const itemIndex = stage.name === 'item' ? stage.index : -1
  const itemQ = itemIndex >= 0 ? questions[itemIndex] : undefined
  const block = itemQ ? blockOf(itemQ.type) : undefined
  const deadline = block?.timeLimitSec ? session?.sectionDeadlines[block.section] : undefined
  const remaining = useDeadline(deadline, onSectionTimeout)

  const inProgress = ['intro', 'section', 'break', 'item'].includes(stage.name)
  useEffect(() => {
    if (!inProgress) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [inProgress])

  /* ---------- screens ---------- */
  const kind = session?.kind
  let title = 'Mock test'
  let next: ExamNext | undefined
  let status: string | undefined
  let position: { n: number; total: number } | undefined
  let body: ReactNode

  switch (stage.name) {
    case 'loading':
      body = <p className="text-slate-600">Loading…</p>
      break
    case 'missing':
      body = (
        <div className="space-y-4">
          <h1 className="text-xl font-semibold">Test not found</h1>
          <p className="text-slate-600">This mock test does not exist on this device.</p>
          <Link to="/mock" className="text-sky-700 underline">
            Back to mock tests
          </Link>
        </div>
      )
      break
    case 'mic':
      title = 'Microphone check'
      body = (
        <MicCheck
          micRequired={needsMicrophone(kind!)}
          onStart={() => (needsMicrophone(kind!) ? setStage({ name: 'intro' }) : void begin())}
        />
      )
      break
    case 'intro':
      title = 'Personal introduction'
      body = <PersonalIntro onCompleted={() => setIntroDone(true)} />
      status = introDone ? 'Completed' : undefined
      next = { onNext: () => void begin() }
      break
    case 'resume': {
      const i = session!.currentIndex
      const q = questions[Math.min(i, total - 1)]
      body = (
        <div className="mx-auto max-w-2xl space-y-5">
          <h1 className="text-xl font-semibold">Resume test</h1>
          <p className="text-slate-700">
            {i < total
              ? `You will continue at question ${i + 1} of ${total} (${SECTION_TITLES[sectionOf(q!.type)]}).`
              : 'All questions are answered; your report is next.'}
          </p>
          <p className="text-slate-700">
            The question you were on when you left starts again from the beginning; any answer you had started on it
            was not saved. Section clocks kept running while you were away.
          </p>
          <button
            type="button"
            onClick={() => void resume()}
            className="rounded border border-sky-700 bg-sky-700 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Resume test
          </button>
        </div>
      )
      break
    }
    case 'section': {
      const sec = sectionOf(questions[stage.index]!.type)
      title = SECTION_TITLES[sec]
      const count = questions.filter((q) => q && sectionOf(q.type) === sec).length
      body = <SectionIntro section={sec} count={count} />
      next = { onNext: () => void startItem(stage.index) }
      break
    }
    case 'break':
      title = 'Break'
      body = <BreakScreen onDone={() => setStage({ name: 'section', index: stage.index })} />
      break
    case 'item': {
      const i = stage.index
      const q = questions[i]!
      const View = QUESTION_VIEWS[q.type]!
      title = SECTION_TITLES[sectionOf(q.type)]
      position = { n: i + 1, total }
      status = completed ? 'Completed' : undefined
      next = { onNext: () => onNextItem(i), confirm: !completed }
      body = (
        <div className="space-y-4">
          <h1 className="text-lg font-semibold text-slate-800">{QUESTION_TYPES[q.type].label}</h1>
          <View
            key={i}
            question={q}
            strict
            disabled={locked}
            submitSignal={signal}
            onSubmit={(response: unknown, recording?: Blob) => onItemSubmit(i, response, recording)}
            onSkip={() => {
              nextRequested.current = true
              onItemSubmit(i, emptyResponse(q))
            }}
          />
        </div>
      )
      break
    }
    case 'scoring':
      title = 'Score report'
      body = (
        <p role="status" className="py-16 text-center text-slate-600">
          Scoring your test…
        </p>
      )
      break
    case 'report':
      title = 'Score report'
      body = <ScoreReport session={session!} attempts={attempts} />
      break
  }

  return (
    <ExamShell title={title} remainingSec={stage.name === 'item' ? remaining : null} position={position} next={next} status={status}>
      {body}
    </ExamShell>
  )
}
