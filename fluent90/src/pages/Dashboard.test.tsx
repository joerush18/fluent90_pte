import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Attempt, QuestionTypeId } from '../domain/types'
import { saveAttempt } from '../storage/attempts'
import { resetDbForTests } from '../storage/db'
import Dashboard, { buildDashboard } from './Dashboard'

const storage = vi.hoisted(() => ({ fail: false }))
vi.mock('../storage/attempts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../storage/attempts')>()
  return {
    ...actual,
    listAttempts: (...args: Parameters<typeof actual.listAttempts>) =>
      storage.fail ? Promise.reject(new Error('IndexedDB unavailable')) : actual.listAttempts(...args),
  }
})
vi.mock('../components/dashboard/TrendChart', () => ({ default: () => <div data-testid="trend-chart" /> }))

const DAY = 86_400_000
let n = 0
function att(type: QuestionTypeId, pct: number, ago = 0, extra: Partial<Attempt> = {}): Attempt {
  n += 1
  return {
    id: `d${n}`,
    questionId: `${type}-x`,
    type,
    mode: 'practice',
    response: null,
    result: { method: 'exact', criteria: [], total: pct, max: 100 },
    provider: 'none',
    createdAt: Date.now() - ago,
    ...extra,
  }
}

const page = () =>
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  )

beforeEach(async () => {
  storage.fail = false
  await resetDbForTests()
})

describe('Dashboard', () => {
  it('shows a loading skeleton, then an empty state for a new user', async () => {
    page()
    expect(screen.getByRole('status')).toHaveTextContent('Loading your progress')
    expect(await screen.findByRole('heading', { name: 'No attempts yet' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start practising' })).toHaveAttribute('href', '/practice')
  })

  it('shows a friendly message when storage is unavailable', async () => {
    storage.fail = true
    page()
    expect(await screen.findByRole('heading', { name: "Your progress can't be loaded" })).toBeInTheDocument()
    expect(screen.getByText(/private browsing/)).toBeInTheDocument()
  })

  it('shows estimated scores, dashes for untested skills, weakest types, recent attempts and the streak', async () => {
    for (const a of [
      att('reading-mc-single', 100),
      att('reading-mc-single', 0, DAY),
      att('reorder-paragraphs', 20),
      att('reorder-paragraphs', 40),
      att('select-missing-word', 50, 0, { mode: 'mock', mockSessionId: 's' }),
      att('write-essay', 0, 0, { pending: true }), // pending: not a result yet
    ])
      await saveAttempt(a)
    page()

    expect(await screen.findByText('Estimated overall')).toBeInTheDocument()
    // Reading: (100 + 0 + 20 + 40) / 4 = 40% → 10 + 80 × 0.4 = 42. Listening: SMW 50% → 50. Overall: mean = 46.
    expect(screen.getByLabelText('Estimated Reading 42')).toBeInTheDocument()
    expect(screen.getByLabelText('Estimated Listening 50')).toBeInTheDocument()
    expect(screen.getByLabelText('Estimated Speaking —')).toBeInTheDocument()
    expect(screen.getByLabelText('Estimated Writing —')).toBeInTheDocument()
    expect(screen.getByLabelText('Estimated overall 46')).toBeInTheDocument()
    expect(screen.getByText('From 5 attempts in the last 30 days')).toBeInTheDocument()
    expect(screen.getByText('2-day streak')).toBeInTheDocument()
    expect(await screen.findByTestId('trend-chart')).toBeInTheDocument()

    const weakest = screen.getByRole('region', { name: 'Weakest question types' })
    const links = within(weakest).getAllByRole('link')
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/practice/reorder-paragraphs', '/practice/reading-mc-single'])
    expect(links[0]).toHaveAccessibleName('Practise Re-order Paragraphs')
    expect(within(weakest).queryByText(/Select Missing Word/)).not.toBeInTheDocument()

    const recent = screen.getByRole('region', { name: 'Recent attempts' })
    expect(within(recent).getAllByRole('listitem')).toHaveLength(5)
    expect(within(recent).getByText('Mock')).toBeInTheDocument()
    expect(within(recent).queryByText('Write Essay')).not.toBeInTheDocument()
  })

  it('says so when nothing was done in the last 30 days', async () => {
    await saveAttempt(att('reading-mc-single', 80, 40 * DAY))
    page()
    expect(await screen.findByText('No attempts in the last 30 days')).toBeInTheDocument()
    expect(screen.getByLabelText('Estimated overall —')).toBeInTheDocument()
    expect(screen.getByText('0-day streak')).toBeInTheDocument()
  })
})

describe('buildDashboard with auto-recorded attempts', () => {
  it('leaves them out of the estimate, window count and weakest types', () => {
    const attempts = [
      att('reading-mc-single', 100),
      att('reading-mc-single', 100),
      att('reading-mc-single', 0, 0, { auto: true }),
      att('reorder-paragraphs', 0, 0, { auto: true }),
      att('reorder-paragraphs', 0, 0, { auto: true }),
    ]
    // Read the clock after creating them: a tick in between would put them in the future.
    const d = buildDashboard(attempts, Date.now())
    expect(d.windowCount).toBe(2)
    expect(d.estimate?.skills.reading).toBe(90)
    expect(d.weakest.map((w) => w.type)).toEqual(['reading-mc-single'])
    expect(d.weakest[0].avgPct).toBe(100)
  })
})
