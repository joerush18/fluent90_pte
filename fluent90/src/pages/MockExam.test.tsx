import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const scoring = vi.hoisted(() => ({ gate: Promise.resolve() as Promise<unknown> }))
vi.mock('../scoring/scoreAttempt', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../scoring/scoreAttempt')>()
  return {
    scoreAttempt: (...args: Parameters<typeof actual.scoreAttempt>) => scoring.gate.then(() => actual.scoreAttempt(...args)),
  }
})

vi.mock('../audio/tts', () => ({
  speak: vi.fn(() => Promise.resolve()),
  speakDialogue: vi.fn(() => Promise.resolve()),
  cancelSpeech: vi.fn(),
}))

import { writeFromDictation } from '../content/listening/writeFromDictation'
import { readingMcSingle } from '../content/reading/readingMcSingle'
import { readAloud } from '../content/speaking/readAloud'
import type { Attempt } from '../domain/types'
import { listAttempts, saveAttempt } from '../storage/attempts'
import { resetDbForTests } from '../storage/db'
import { getMockSession, saveMockSession, type MockSession } from '../storage/mockSessions'
import MockExam from './MockExam'
import MockHome from './MockHome'

const mcs = readingMcSingle
const correctOption = (i: number) => mcs[i].options[mcs[i].answers[0]]

function session(over: Partial<MockSession> = {}): MockSession {
  return {
    id: 's1',
    kind: 'reading',
    itemIds: [mcs[0].id, mcs[1].id, mcs[2].id],
    currentIndex: 0,
    startedAt: Date.now(),
    sectionDeadlines: { reading: Date.now() + 30 * 60_000 },
    begun: true,
    ...over,
  }
}

function exam(id = 's1') {
  return render(
    <MemoryRouter initialEntries={[`/mock/${id}`]}>
      <Routes>
        <Route path="/mock/:sessionId" element={<MockExam />} />
        <Route path="/mock" element={<p>Mock home</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

async function resume(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Resume test' }))
}

async function next(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Next' }))
  const dialog = await screen.findByRole('dialog')
  await user.click(within(dialog).getByRole('button', { name: 'Yes' }))
}

beforeEach(async () => {
  scoring.gate = Promise.resolve()
  await resetDbForTests()
  localStorage.clear()
})
afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.classList.remove('dark')
})

describe('MockExam', () => {
  it('MockExam resumes at currentIndex after remount', async () => {
    await saveMockSession(session({ currentIndex: 2 }))
    const user = userEvent.setup()
    const first = exam()
    expect(await screen.findByRole('heading', { name: 'Resume test' })).toBeInTheDocument()
    expect(screen.getByText(/starts again from the beginning/)).toBeInTheDocument()
    await resume(user)
    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
    expect(screen.getByText(mcs[2].prompt)).toBeInTheDocument()
    first.unmount()

    exam()
    await resume(user)
    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
  })

  it('no back button rendered; Next opens confirm dialog', async () => {
    await saveMockSession(session())
    const user = userEvent.setup()
    exam()
    await resume(user)
    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /back|prev/i })).toBeNull()
    // Views do not show their own Submit in the exam.
    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByRole('button', { name: 'Yes' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument()

    await next(user)
    expect(await screen.findByText('Question 2 of 3')).toBeInTheDocument()
    // Saved before the next question was shown.
    expect((await getMockSession('s1'))!.currentIndex).toBe(1)
  })

  it('forces the light theme while the exam is open', async () => {
    document.documentElement.classList.add('dark')
    await saveMockSession(session())
    const { unmount } = exam()
    await screen.findByRole('button', { name: 'Resume test' })
    expect(document.documentElement).not.toHaveClass('dark')
    unmount()
    expect(document.documentElement).toHaveClass('dark')
  })

  it('scores not shown until report', async () => {
    await saveMockSession(session({ itemIds: [mcs[0].id, mcs[1].id] }))
    const user = userEvent.setup()
    exam()
    await resume(user)
    await user.click(screen.getByLabelText(correctOption(0)))
    await next(user)
    expect(await screen.findByText('Question 2 of 2')).toBeInTheDocument()
    // No result panel, score table or mark after an answer.
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByText(/your score|scoring|1\s*\/\s*1/i)).toBeNull()
    await next(user)

    expect(await screen.findByRole('heading', { name: 'Score report' })).toBeInTheDocument()
    // Reading only: MCS 1/1 and 0/1 → reading 50; other skills untested.
    const overall = screen.getByRole('group', { name: 'Overall score' })
    expect(within(overall).getByText('50')).toBeInTheDocument()
    expect(screen.getByText(/not affiliated with Pearson/)).toBeInTheDocument()
    expect((await getMockSession('s1'))!.finishedAt).toBeTypeOf('number')
    const attempts = await listAttempts({ mode: 'mock' })
    expect(attempts).toHaveLength(2)
    expect(attempts.every((a) => a.mockSessionId === 's1')).toBe(true)
  })

  it('section timeout submits the current answer and the remaining items empty', async () => {
    const start = Date.now()
    await saveMockSession(session({ sectionDeadlines: { reading: start + 60_000 } }))
    const user = userEvent.setup()
    exam()
    await resume(user)
    await user.click(screen.getByLabelText(correctOption(0)))

    vi.spyOn(Date, 'now').mockReturnValue(start + 61_000)
    expect(await screen.findByRole('heading', { name: 'Score report' }, { timeout: 3000 })).toBeInTheDocument()

    const attempts = await listAttempts({ mode: 'mock' })
    expect(attempts).toHaveLength(3)
    const byQ = Object.fromEntries(attempts.map((a) => [a.questionId, a.result.total]))
    expect(byQ).toEqual({ [mcs[0].id]: 1, [mcs[1].id]: 0, [mcs[2].id]: 0 })
    // Items the section clock emptied are marked auto (kept out of practice stats); the real answer is not.
    expect(Object.fromEntries(attempts.map((a) => [a.questionId, a.auto === true]))).toEqual({
      [mcs[0].id]: false,
      [mcs[1].id]: true,
      [mcs[2].id]: true,
    })
  })

  it('a deadline already past on resume submits the section empty without showing it', async () => {
    await saveMockSession(session({ currentIndex: 1, sectionDeadlines: { reading: Date.now() - 1000 } }))
    const user = userEvent.setup()
    exam()
    await resume(user)
    expect(await screen.findByRole('heading', { name: 'Score report' })).toBeInTheDocument()
    const attempts = await listAttempts({ mode: 'mock' })
    expect(attempts).toHaveLength(2)
    expect(attempts.every((a) => a.auto === true)).toBe(true)
  })

  it('resume uses the saved deadline', async () => {
    await saveMockSession(session({ currentIndex: 1, sectionDeadlines: { reading: Date.now() + 125_000 } }))
    const user = userEvent.setup()
    exam()
    await resume(user)
    expect(screen.getByRole('timer')).toHaveTextContent(/02:0[45]/)
  })

  it('a finished session opens its report', async () => {
    await saveMockSession(session({ finishedAt: Date.now() }))
    exam()
    expect(await screen.findByRole('heading', { name: 'Score report' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /mock tests/i })).toHaveAttribute('href', '/mock')
  })

  it('viewing a finished report never arms the leave warning', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    await saveMockSession(session({ finishedAt: Date.now() }))
    exam()
    expect(await screen.findByRole('heading', { name: 'Score report' })).toBeInTheDocument()
    expect(add.mock.calls.filter(([type]) => type === 'beforeunload')).toHaveLength(0)
  })

  it('an unfinished test does arm the leave warning', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    await saveMockSession(session())
    const user = userEvent.setup()
    exam()
    await resume(user)
    await screen.findByRole('button', { name: 'Next' })
    expect(add.mock.calls.some(([type]) => type === 'beforeunload')).toBe(true)
  })

  it('a full test cannot start without a microphone', async () => {
    await saveMockSession(session({ kind: 'full', begun: undefined }))
    const user = userEvent.setup()
    exam()
    await user.click(await screen.findByRole('button', { name: 'Record' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start test' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: /continue without speaking/ })).toBeNull()
  })

  it('a listening sectional can continue without a microphone', async () => {
    await saveMockSession(session({ kind: 'listening', begun: undefined, itemIds: [writeFromDictation[0].id], sectionDeadlines: {} }))
    const user = userEvent.setup()
    exam()
    await user.click(await screen.findByRole('button', { name: /continue without speaking/ }))
    expect(await screen.findByRole('heading', { name: 'Listening' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Question 1 of 1')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('43:00')
    expect((await getMockSession('s1'))!.sectionDeadlines.listening).toBeTypeOf('number')
  })
})

describe('MockExam: pending scores', () => {
  const pendingAttempt = (qid: string, response: unknown): Attempt => ({
    id: `p-${qid}`,
    questionId: qid,
    type: 'reading-mc-single',
    mode: 'mock',
    mockSessionId: 's1',
    response,
    result: { method: 'basic', criteria: [], total: 0, max: 0 },
    pending: true,
    provider: 'none',
    createdAt: Date.now(),
  })

  it.each([
    ['all answered, refreshed while scoring', {}],
    ['already finished', { finishedAt: Date.now() }],
  ])('a pending attempt left by a refresh is re-scored when the report opens (%s)', async (_label, over) => {
    await saveMockSession(session({ itemIds: [mcs[0].id, mcs[1].id], currentIndex: 2, ...over }))
    await saveAttempt(pendingAttempt(mcs[0].id, [mcs[0].answers[0]]))
    // mcs[1] has no attempt at all: it counts as 0.
    exam()
    expect(await screen.findByRole('heading', { name: 'Score report' })).toBeInTheDocument()
    const [a] = await listAttempts({ mode: 'mock', includePending: true })
    expect(a.pending).toBeUndefined()
    expect(a.result.total).toBe(1)
    // Reading: 1/1 and a missing 0 → 50 (not 90 from the scored item alone).
    expect(within(screen.getByRole('group', { name: 'Overall score' })).getByText('50')).toBeInTheDocument()
    expect((await getMockSession('s1'))!.finishedAt).toBeTypeOf('number')
  })

  it('finishedAt is not set while scores are pending', async () => {
    let release!: () => void
    scoring.gate = new Promise<void>((r) => (release = r))
    await saveMockSession(session({ itemIds: [mcs[0].id] }))
    const user = userEvent.setup()
    exam()
    await resume(user)
    await user.click(screen.getByLabelText(correctOption(0)))
    await next(user)
    expect(await screen.findByText('Scoring your test…')).toBeInTheDocument()

    // The answer is saved right away, marked pending; normal readers do not see it.
    const saved = await listAttempts({ mode: 'mock', includePending: true })
    expect(saved).toHaveLength(1)
    expect(saved[0].pending).toBe(true)
    expect(await listAttempts({ mode: 'mock' })).toHaveLength(0)
    const s = (await getMockSession('s1'))!
    expect(s.finishedAt).toBeUndefined()
    expect(s.currentIndex).toBe(1)

    release()
    expect(await screen.findByRole('heading', { name: 'Score report' })).toBeInTheDocument()
    expect((await getMockSession('s1'))!.finishedAt).toBeTypeOf('number')
    const [done] = await listAttempts({ mode: 'mock' })
    expect(done.id).toBe(saved[0].id)
    expect(done.result.total).toBe(1)
  })
})

describe('MockExam: resume extras', () => {
  it('resuming a full test with speaking ahead checks the microphone first', async () => {
    await saveMockSession(session({ kind: 'full', itemIds: [readAloud[0].id], sectionDeadlines: {} }))
    exam()
    expect(await screen.findByRole('heading', { name: 'Microphone check' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Resume test' })).toBeNull()
  })

  it('a break still owed after a refresh is offered again', async () => {
    await saveMockSession(
      session({ kind: 'full', itemIds: [mcs[0].id, writeFromDictation[0].id], currentIndex: 1, breakPending: true }),
    )
    const user = userEvent.setup()
    exam()
    await resume(user)
    expect(screen.getByRole('heading', { name: 'Optional break' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Skip break' }))
    expect(await screen.findByRole('heading', { name: 'Listening' })).toBeInTheDocument()
    expect((await getMockSession('s1'))!.breakPending).toBe(false)
  })
})

describe('MockHome', () => {
  function home() {
    return render(
      <MemoryRouter initialEntries={['/mock']}>
        <Routes>
          <Route path="/mock" element={<MockHome />} />
          <Route path="/mock/:sessionId" element={<MockExam />} />
        </Routes>
      </MemoryRouter>,
    )
  }

  it('offers resume and lists past reports with their overall score', async () => {
    await saveMockSession(session({ id: 'open', currentIndex: 1 }))
    await saveMockSession(session({ id: 'done', finishedAt: Date.now() }))
    home()
    expect(await screen.findByRole('button', { name: 'Resume test' })).toBeInTheDocument()
    const link = await screen.findByRole('link', { name: /Reading/ })
    expect(link).toHaveAttribute('href', '/mock/done')
    expect(within(link).getByText('10')).toBeInTheDocument()
  })

  it('starting a sectional creates a session and opens the exam', async () => {
    const user = userEvent.setup()
    home()
    await user.click(screen.getByRole('button', { name: 'Start Reading' }))
    expect(await screen.findByRole('heading', { name: 'Microphone check' })).toBeInTheDocument()
  })
})
