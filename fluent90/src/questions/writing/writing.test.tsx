import 'fake-indexeddb/auto'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

vi.mock('../../audio/tts', () => ({
  speak: vi.fn(() => Promise.resolve()),
  speakDialogue: vi.fn(() => Promise.resolve()),
  cancelSpeech: vi.fn(),
}))

import { speak } from '../../audio/tts'
import { summarizeSpokenText } from '../../content/listening/summarizeSpokenText'
import { summarizeWrittenText } from '../../content/writing/summarizeWrittenText'
import { writeEssay } from '../../content/writing/writeEssay'
import PracticeRunner from '../../pages/PracticeRunner'
import { listAttempts } from '../../storage/attempts'
import { resetDbForTests } from '../../storage/db'
import { isTypeReady } from '../registry'
import SummarizeWrittenTextView from './SummarizeWrittenTextView'
import WriteEssayView from './WriteEssayView'

beforeEach(async () => {
  await resetDbForTests()
  localStorage.clear()
})
afterEach(() => {
  vi.clearAllMocks()
  vi.useRealTimers()
})

function runner(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice/:typeId" element={<PracticeRunner />} />
          <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
      </Routes>
    </MemoryRouter>,
  )
}

const box = () => screen.getByRole('textbox', { name: 'Your response' })

describe('Writing screens', () => {
  it('all three writing types are ready', () => {
    for (const t of ['summarize-written-text', 'write-essay', 'summarize-spoken-text'] as const) expect(isTypeReady(t), t).toBe(true)
  })

  it('SWT shows the passage, timer and live word count; submit shows criteria, notice and model answer', async () => {
    const user = userEvent.setup()
    const q = summarizeWrittenText[0]
    runner(`/practice/summarize-written-text?q=${q.id}`)
    expect(screen.getByText(q.passage.slice(0, 60), { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('10:00')

    const t = box()
    expect(t).toHaveAttribute('spellcheck', 'false')
    expect(t).toHaveAttribute('autocomplete', 'off')
    expect(t).toHaveAttribute('autocorrect', 'off')
    expect(t).toHaveAttribute('autocapitalize', 'off')

    await user.type(t, 'Cities   are hot.')
    expect(screen.getByText('Word count: 3')).toBeInTheDocument()
    await user.clear(t)
    fireEvent.change(t, { target: { value: q.modelAnswer } })
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByText('9 / 9')).toBeInTheDocument()
    expect(screen.getByText('Basic scoring is a rough heuristic — add an AI provider in Settings for a real assessment')).toBeInTheDocument()
    const breakdown = screen.getByRole('table')
    for (const label of ['Content', 'Form', 'Grammar', 'Vocabulary']) expect(within(breakdown).getByText(label)).toBeInTheDocument()
    expect(within(breakdown).getByText('1/1')).toBeInTheDocument()

    // Model answer and key points are collapsed until opened.
    const summary = screen.getByText('Model answer and key points')
    const details = summary.closest('details')!
    expect(details).not.toHaveAttribute('open')
    await user.click(summary)
    expect(details).toHaveAttribute('open')
    expect(within(details).getByText(q.modelAnswer)).toBeInTheDocument()
    for (const k of q.keyPoints) expect(within(details).getByText(k)).toBeInTheDocument()

    expect(box()).toBeDisabled()
    await waitFor(async () => expect(await listAttempts({ type: 'summarize-written-text' })).toHaveLength(1))
    const [a] = await listAttempts({ type: 'summarize-written-text' })
    expect(a.response).toBe(q.modelAnswer)
    expect(a.result.method).toBe('basic')
  })

  it('WE auto-submits the typed text once when the 20-minute timer runs out', () => {
    vi.useFakeTimers()
    const q = writeEssay[0]
    const onSubmit = vi.fn()
    render(<WriteEssayView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    expect(screen.getByText(q.prompt)).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('20:00')
    fireEvent.change(box(), { target: { value: 'My essay so far.' } })
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('19:00')
    act(() => {
      vi.advanceTimersByTime(1140_000)
    })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('My essay so far.')
    act(() => {
      vi.advanceTimersByTime(600_000)
    })
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('submitting twice only submits once, and no auto-submit follows', () => {
    vi.useFakeTimers()
    const q = summarizeWrittenText[1]
    const onSubmit = vi.fn()
    render(<SummarizeWrittenTextView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    fireEvent.change(box(), { target: { value: 'A summary.' } })
    const submit = screen.getByRole('button', { name: 'Submit' })
    fireEvent.click(submit)
    fireEvent.click(submit)
    act(() => {
      vi.advanceTimersByTime(700_000)
    })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('A summary.')
  })

  it('SST plays the lecture, then starts the 10-minute timer; the model answer scores full marks', async () => {
    const user = userEvent.setup()
    const q = summarizeSpokenText[0]
    runner(`/practice/summarize-spoken-text?q=${q.id}`)
    await waitFor(() => expect(speak).toHaveBeenCalledWith((q.audio as { script: string }).script, expect.anything()))
    expect(await screen.findByRole('timer')).toHaveTextContent('10:00')
    fireEvent.change(box(), { target: { value: q.modelAnswer } })
    expect(screen.getByText(/Word count: 61/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(await screen.findByText('12 / 12')).toBeInTheDocument()
    expect(within(screen.getByRole('table')).getByText('Spelling')).toBeInTheDocument()
  })
})

describe('Writing with an AI provider', () => {
  const geminiReply = (scores: Record<string, number>) =>
    new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    criteria: Object.entries(scores).map(([key, score]) => ({ key, score, feedback: `AI on ${key}` })),
                    overallFeedback: 'A clear, accurate summary.',
                  }),
                },
              ],
            },
          },
        ],
      }),
      { status: 200 },
    )

  afterEach(() => vi.unstubAllGlobals())

  it('shows "Scored by Gemini" and the examiner feedback', async () => {
    localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'gemini', geminiKey: 'k' }))
    vi.stubGlobal('fetch', vi.fn(async () => geminiReply({ content: 3, form: 1, grammar: 2, vocabulary: 2 })))
    const user = userEvent.setup()
    const q = summarizeWrittenText[0]
    runner(`/practice/summarize-written-text?q=${q.id}`)
    fireEvent.change(box(), { target: { value: q.modelAnswer } })
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(await screen.findByText('8 / 9')).toBeInTheDocument()
    expect(screen.getByText('Scored by Gemini')).toBeInTheDocument()
    expect(screen.getByText('A clear, accurate summary.')).toBeInTheDocument()
    expect(screen.getByText('AI on content')).toBeInTheDocument()
    await waitFor(async () => expect(await listAttempts()).toHaveLength(1))
  })

  it('does not save the attempt if the user leaves while AI scoring is in flight', async () => {
    localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'gemini', geminiKey: 'k' }))
    let release: (r: Response) => void = () => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((res) => (release = res))))
    const user = userEvent.setup()
    const q = summarizeWrittenText[0]
    const { unmount } = runner(`/practice/summarize-written-text?q=${q.id}`)
    fireEvent.change(box(), { target: { value: q.modelAnswer } })
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    unmount()
    await act(async () => {
      release(geminiReply({ content: 3, form: 1, grammar: 2, vocabulary: 2 }))
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(await listAttempts()).toHaveLength(0)
  })
})
