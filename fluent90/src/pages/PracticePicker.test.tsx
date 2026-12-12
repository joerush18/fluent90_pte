import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { saveAttempt } from '../storage/attempts'
import { resetDbForTests } from '../storage/db'
import PracticePicker from './PracticePicker'

beforeEach(() => resetDbForTests())

it('leaves attempts a mock recorded empty out of the averages', async () => {
  const mk = (id: string, total: number, auto?: true) =>
    saveAttempt({
      id,
      questionId: 'reorder-paragraphs-01',
      type: 'reorder-paragraphs',
      mode: 'mock',
      response: [],
      result: { method: 'exact', criteria: [], total, max: 4 },
      provider: 'none',
      createdAt: Date.now(),
      ...(auto ? { auto } : {}),
    })
  await mk('a1', 4)
  await mk('a2', 2)
  await mk('a3', 0, true)
  render(
    <MemoryRouter>
      <PracticePicker />
    </MemoryRouter>,
  )
  const card = screen.getByRole('link', { name: /Re-order Paragraphs/ })
  expect(await within(card).findByText('75%')).toBeInTheDocument() // average of 100% and 50%
  expect(within(card).getByText('2')).toBeInTheDocument() // attempts
})

it('scrolls to the section named in the URL hash', async () => {
  const spy = vi.fn()
  Element.prototype.scrollIntoView = spy
  render(
    <MemoryRouter initialEntries={['/practice#section-reading']}>
      <PracticePicker />
    </MemoryRouter>,
  )
  await vi.waitFor(() => expect(spy).toHaveBeenCalled())
  expect((spy.mock.contexts[0] as Element).querySelector('#section-reading')).not.toBeNull()
})

it('scrolls only after the stats have rendered, so the target does not move', async () => {
  await saveAttempt({
    id: 'r1',
    questionId: 'reorder-paragraphs-01',
    type: 'reorder-paragraphs',
    mode: 'practice',
    response: [],
    result: { method: 'exact', criteria: [], total: 3, max: 4 },
    provider: 'none',
    createdAt: Date.now(),
  })
  const seen: boolean[] = []
  Element.prototype.scrollIntoView = vi.fn(() => {
    seen.push(document.body.textContent!.includes('75%'))
  })
  render(
    <MemoryRouter initialEntries={['/practice#section-listening']}>
      <PracticePicker />
    </MemoryRouter>,
  )
  await vi.waitFor(() => expect(seen.length).toBeGreaterThan(0))
  expect(seen.every(Boolean)).toBe(true)
})

describe('practice hub', () => {
  const hub = () =>
    render(
      <MemoryRouter>
        <PracticePicker />
      </MemoryRouter>,
    )

  it('is titled Practice', () => {
    hub()
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument()
  })

  it('shows an empty progress strip with a dashboard link before any attempt', async () => {
    hub()
    const progress = screen.getByRole('region', { name: 'Your progress' })
    expect(await within(progress).findByText('Answer a question to see your scores here.')).toBeInTheDocument()
    expect(within(progress).getByRole('link', { name: 'Open dashboard' })).toHaveAttribute('href', '/dashboard')
  })

  it('shows estimated scores once there are attempts', async () => {
    await saveAttempt({
      id: 'p1',
      questionId: 'reorder-paragraphs-01',
      type: 'reorder-paragraphs',
      mode: 'practice',
      response: [],
      result: { method: 'exact', criteria: [], total: 3, max: 4 },
      provider: 'none',
      createdAt: Date.now(),
    })
    hub()
    const progress = screen.getByRole('region', { name: 'Your progress' })
    expect(await within(progress).findByText('Estimated overall')).toBeInTheDocument()
  })

  it('lists the four mock tests, each opening the mock test page', () => {
    hub()
    const mocks = screen.getByRole('region', { name: 'Mock tests' })
    const cards = within(within(mocks).getByRole('list')).getAllByRole('link')
    expect(cards.map((c) => c.getAttribute('href'))).toEqual(['/mock', '/mock', '/mock', '/mock'])
    expect(cards[0]).toHaveAccessibleName(/Full mock test/)
    expect(within(mocks).getByRole('link', { name: 'Open mock tests' })).toHaveAttribute('href', '/mock')
  })

  it('sends module cards to the module page, not straight into a question', () => {
    hub()
    expect(screen.getByRole('link', { name: /Read Aloud/ })).toHaveAttribute('href', '/practice/read-aloud')
  })
})
