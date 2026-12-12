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
    expect(screen.getByText(/all 22 PTE Academic question types/i)).toBeInTheDocument()
    const starts = screen.getAllByRole('link', { name: 'Start practising free' })
    expect(starts).toHaveLength(2)
    for (const a of starts) expect(a).toHaveAttribute('href', '/practice')
    expect(screen.getByRole('link', { name: 'Take a mock test' })).toHaveAttribute('href', '/mock')
    expect(screen.getByRole('heading', { level: 2, name: 'Start your PTE practice today' })).toBeInTheDocument()
    expect(screen.getByText('No account. Your progress stays in this browser.')).toBeInTheDocument()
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
    expect(screen.getByLabelText('Overall estimate 64 of 90')).toBeInTheDocument()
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
    expect(await screen.findByLabelText('Overall estimate 90 of 90')).toBeInTheDocument()
    expect(screen.queryByText(/Example progress/)).toBeNull()
  })

  it('puts the enrolment band on the sunshine clay band class', () => {
    page()
    const h = screen.getByRole('heading', { level: 2, name: 'Start your PTE practice today' })
    expect(h.closest('section')).toHaveClass('clay-band-sun')
  })

  it('only pulses the loading skeleton when motion is allowed', () => {
    mockList.mockReset()
    mockList.mockImplementation(() => new Promise(() => {}))
    page()
    const sk = screen.getByLabelText('Loading progress')
    expect(sk.className).toContain('motion-safe:animate-pulse')
    expect(sk.className.split(/\s+/)).not.toContain('animate-pulse')
  })

  it('labels the testimonials as samples', () => {
    page()
    const label = screen.getByText('Sample quotes — illustrative, not real reviews')
    const section = label.closest('section')!
    expect(within(section).getAllByRole('figure')).toHaveLength(3)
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
