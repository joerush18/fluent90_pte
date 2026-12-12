import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Attempt } from '../domain/types'
import { listAttempts } from '../storage/attempts'
import { saveSettings } from '../storage/settings'
import Home from './Home'

vi.mock('../storage/attempts', () => ({ listAttempts: vi.fn() }))
const mockList = vi.mocked(listAttempts)

const page = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )

const attempt = (id: string): Attempt => ({
  id,
  questionId: 'reorder-paragraphs-01',
  type: 'reorder-paragraphs',
  mode: 'practice',
  response: [],
  result: { method: 'exact', criteria: [], total: 4, max: 4 },
  provider: 'none',
  createdAt: Date.now(),
})

beforeEach(() => {
  mockList.mockReset()
  mockList.mockResolvedValue([])
})
afterEach(() => localStorage.clear())

describe('Home landing page', () => {
  it('has the hero and enrolment calls to action', () => {
    page()
    expect(screen.getByRole('heading', { level: 1, name: 'Fluent90' })).toBeInTheDocument()
    expect(screen.getAllByText(/all 22 PTE Academic question types/i).length).toBeGreaterThanOrEqual(1)
    const starts = screen.getAllByRole('link', { name: 'Start practising free' })
    expect(starts).toHaveLength(2)
    for (const a of starts) expect(a).toHaveAttribute('href', '/practice')
    expect(screen.getByRole('link', { name: 'Take a mock test' })).toHaveAttribute('href', '/mock')
    expect(screen.getByRole('heading', { level: 2, name: 'Start your PTE practice today' })).toBeInTheDocument()
    expect(screen.getByText('No account needed')).toBeInTheDocument()
    expect(screen.getByText('Progress stays in this browser')).toBeInTheDocument()
  })

  it('previews the course by test part, linking into the picker', () => {
    page()
    for (const [name, id] of [
      ['Speaking & Writing', 'speaking-writing'],
      ['Reading', 'reading'],
      ['Listening', 'listening'],
    ])
      expect(screen.getByRole('heading', { level: 3, name }).closest('a')).toHaveAttribute('href', `/practice#section-${id}`)
    expect(screen.getAllByText(/^\d+ question types$/)).toHaveLength(3)
  })

  it('shows labelled example progress when there are no attempts', async () => {
    page()
    expect(await screen.findByText(/Example progress/)).toBeInTheDocument()
    expect(screen.getAllByLabelText('Overall estimate 64 of 90').length).toBeGreaterThanOrEqual(1)
  })

  it('falls back to the example when storage fails', async () => {
    mockList.mockReset()
    mockList.mockImplementation(() => Promise.reject(new Error('idb blocked')))
    page()
    expect(await screen.findByText(/Example progress/)).toBeInTheDocument()
  })

  it('shows real progress once the user has answered', async () => {
    mockList.mockResolvedValue([attempt('a1'), attempt('a2')])
    page()
    expect((await screen.findAllByLabelText('Overall estimate 90 of 90')).length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByText(/Example progress/)).toBeNull()
    // Reading-only attempts: other skills have no estimate and show a dash, never NaN.
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(1)
    expect(document.body.textContent).not.toContain('NaN')
  })

  it('puts the enrolment card on the blue band', () => {
    page()
    const h = screen.getByRole('heading', { level: 2, name: 'Start your PTE practice today' })
    expect(h.closest('section')).toHaveClass('clay-band')
  })

  it('shows the hero stats and a compact progress card', async () => {
    page()
    for (const t of ['22', 'question types', '10–90', 'score estimate', 'practice questions']) expect(screen.getAllByText(t).length).toBeGreaterThanOrEqual(1)
    expect(await screen.findByRole('link', { name: 'Continue practising' })).toHaveAttribute('href', '/practice')
  })

  it('shows the Pearson disclaimer at most once in the page body', () => {
    page()
    expect(screen.queryAllByText(/not affiliated with Pearson/i).length).toBeLessThanOrEqual(1)
  })

  it('only pulses the loading skeleton when motion is allowed', () => {
    mockList.mockReset()
    mockList.mockImplementation(() => new Promise(() => {}))
    page()
    for (const sk of screen.getAllByLabelText('Loading progress')) {
      expect(sk.className).toContain('motion-safe:animate-pulse')
      expect(sk.className.split(/\s+/)).not.toContain('animate-pulse')
    }
  })

  it('labels the testimonials as samples', () => {
    page()
    const label = screen.getByText('Sample quotes — illustrative, not real reviews')
    const section = label.closest('section')!
    expect(within(section).getAllByRole('figure')).toHaveLength(3)
  })

  it('keeps pastel eyebrow fills in dark mode (they carry ink text)', () => {
    page()
    const chip = screen.getByText('All 22 PTE Academic question types')
    expect(chip.className).toMatch(/(^|\s)!bg-/)
  })

  it('only lifts catalogue cards on hover when motion is allowed', () => {
    page()
    const card = screen.getByRole('heading', { level: 3, name: 'Reading' }).closest('a')!
    for (const c of card.className.split(/\s+/)) if (c.includes('hover:') && c.includes('translate')) expect(c.startsWith('motion-safe:')).toBe(true)
  })

  it('states no exam timings it cannot keep current', () => {
    page()
    expect(document.body.textContent).not.toMatch(/min in the exam/)
  })

  it('uses no emoji', () => {
    page()
    expect(document.body.textContent).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  it('names the AI options and the active provider', () => {
    page()
    expect(screen.getByText(/Gemini, Groq \(with Whisper\) or Ollama/)).toBeInTheDocument()
    expect(screen.getByText('basic scoring (no AI)')).toBeInTheDocument()
  })

  it('shows a chosen provider', () => {
    saveSettings({ provider: 'groq', ollamaUrl: 'http://localhost:11434' })
    page()
    expect(screen.getByText('Active:')).toHaveTextContent('Active: Groq')
  })
})
