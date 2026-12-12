import 'fake-indexeddb/auto'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { Attempt } from '../../domain/types'
import { resetDbForTests } from '../../storage/db'
import { listAttempts, saveAttempt } from '../../storage/attempts'
import { scoreObjective } from '../../scoring/objective'
import { reorderParagraphs } from '../../content/reading/reorderParagraphs'
import { rwFillBlanks } from '../../content/reading/rwFillBlanks'
import { readingFillBlanks } from '../../content/reading/readingFillBlanks'
import { readingMcSingle } from '../../content/reading/readingMcSingle'
import { readingMcMultiple } from '../../content/reading/readingMcMultiple'
import PracticeRunner from '../../pages/PracticeRunner'
import PracticePicker from '../../pages/PracticePicker'
import ResultPanel from '../../components/results/ResultPanel'
import RwFillBlanksView from './RwFillBlanksView'
import ReadingMcView from './ReadingMcView'
import ReadingFillBlanksView from './ReadingFillBlanksView'

beforeEach(async () => {
  await resetDbForTests()
  localStorage.clear()
})

/** Minimal DataTransfer stand-in: jsdom does not implement one. */
function dataTransfer() {
  const data: Record<string, string> = {}
  return {
    dataTransfer: {
      dropEffect: 'move',
      effectAllowed: 'move',
      setData: (k: string, v: string) => void (data[k] = v),
      getData: (k: string) => data[k] ?? '',
    },
  }
}

function paragraphItems() {
  return within(screen.getByRole('list', { name: 'Paragraphs' })).getAllByRole('listitem')
}

function currentOrder(texts: { id: string; text: string }[]): string[] {
  return paragraphItems().map((li) => texts.find((p) => li.textContent?.includes(p.text))!.id)
}

describe('Reading screens', () => {
  it('RO drag/keyboard reorder then submit saves attempt with exact score', async () => {
    const user = userEvent.setup()
    const q = reorderParagraphs[0]
    render(
      <MemoryRouter initialEntries={[`/practice/reorder-paragraphs?q=${q.id}`]}>
        <Routes>
          <Route path="/practice/:typeId" element={<PracticeRunner />} />
          <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByText(`Question 1 of ${reorderParagraphs.length}`)).toBeInTheDocument()

    const correct = q.paragraphs.map((p) => p.id)
    const start = currentOrder(q.paragraphs)
    expect(start).not.toEqual(correct) // displayed shuffled, never pre-solved

    // Drag the second paragraph onto the first.
    const items = paragraphItems()
    const dt = dataTransfer()
    fireEvent.dragStart(items[1], dt)
    fireEvent.dragOver(items[0], dt)
    fireEvent.drop(items[0], dt)
    fireEvent.dragEnd(items[1], dt)
    expect(currentOrder(q.paragraphs)).toEqual([start[1], start[0], ...start.slice(2)])

    // Each move button names its paragraph by its opening words.
    const firstText = q.paragraphs.find((p) => p.id === currentOrder(q.paragraphs)[0])!.text
    const opening = firstText.split(/\s+/).slice(0, 3).join(' ')
    const down = within(paragraphItems()[0]).getByRole('button', { name: /move down/i })
    expect(down.getAttribute('aria-label')).toContain(`paragraph 1: ${opening}`)
    expect(down.getAttribute('aria-label')!.split(': ')[1].split(' ').length).toBeLessThanOrEqual(6)

    // Then solve it with the accessible Move up buttons.
    for (let i = 0; i < correct.length; i++) {
      let idx = currentOrder(q.paragraphs).indexOf(correct[i])
      while (idx > i) {
        await user.click(within(paragraphItems()[idx]).getByRole('button', { name: /move up/i }))
        idx--
      }
    }
    expect(currentOrder(q.paragraphs)).toEqual(correct)

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(await screen.findByText('Exact')).toBeInTheDocument()

    await waitFor(async () => expect(await listAttempts({ type: 'reorder-paragraphs' })).toHaveLength(1))
    const [a] = await listAttempts({ type: 'reorder-paragraphs' })
    expect(a).toMatchObject({ questionId: q.id, mode: 'practice', provider: 'none', response: correct })
    expect(a.result.total).toBe(correct.length - 1)
    expect(a.result.max).toBe(correct.length - 1)

    // Inputs are locked after submit.
    expect(within(paragraphItems()[0]).getByRole('button', { name: /move down/i })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Submit' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next question' })).toBeInTheDocument()
  })

  it('RWFIB dropdown selections produce response string[]', async () => {
    const user = userEvent.setup()
    const q = rwFillBlanks[0]
    const onSubmit = vi.fn()
    render(<RwFillBlanksView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    const selects = screen.getAllByRole('combobox')
    expect(selects).toHaveLength(q.blanks.length)
    await user.selectOptions(selects[0], 'support')
    await user.selectOptions(selects[2], 'vulnerable')
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onSubmit).toHaveBeenCalledWith(['support', '', 'vulnerable', '', ''])
  })

  it('RWFIB inputs are disabled when locked', () => {
    const q = rwFillBlanks[0]
    render(<RwFillBlanksView question={q} strict={false} disabled onSubmit={() => {}} />)
    for (const s of screen.getAllByRole('combobox')) expect(s).toBeDisabled()
  })

  it('MC single maps the shuffled display back to the original index', async () => {
    const user = userEvent.setup()
    const q = readingMcSingle[0]
    const onSubmit = vi.fn()
    render(<ReadingMcView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    await user.click(screen.getByRole('radio', { name: q.options[q.answers[0]] }))
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onSubmit).toHaveBeenCalledWith([q.answers[0]])
  })

  it('MC multiple returns sorted original indices', async () => {
    const user = userEvent.setup()
    const q = readingMcMultiple[0]
    const onSubmit = vi.fn()
    render(<ReadingMcView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    await user.click(screen.getByRole('checkbox', { name: q.options[3] }))
    await user.click(screen.getByRole('checkbox', { name: q.options[0] }))
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onSubmit).toHaveBeenCalledWith([0, 3])
  })

  it('RFIB places words by click and by drag, and returns them to the bank', async () => {
    const user = userEvent.setup()
    const q = readingFillBlanks[0]
    const onSubmit = vi.fn()
    render(<ReadingFillBlanksView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    const bank = screen.getByRole('group', { name: 'Word bank' })

    // Click fallback: pick a word, then a blank.
    await user.click(within(bank).getByRole('button', { name: 'traces' }))
    await user.click(screen.getByRole('button', { name: /^Blank 1/ }))
    expect(within(bank).queryByRole('button', { name: 'traces' })).not.toBeInTheDocument()

    // Native drag.
    const dt = dataTransfer()
    fireEvent.dragStart(within(bank).getByRole('button', { name: 'duration' }), dt)
    fireEvent.dragOver(screen.getByRole('button', { name: /^Blank 2/ }), dt)
    fireEvent.drop(screen.getByRole('button', { name: /^Blank 2/ }), dt)

    // Misplace and return a word.
    await user.click(within(bank).getByRole('button', { name: 'ignore' }))
    await user.click(screen.getByRole('button', { name: /^Blank 3/ }))
    await user.click(screen.getByRole('button', { name: /^Blank 3/ }))
    expect(within(bank).getByRole('button', { name: 'ignore' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onSubmit).toHaveBeenCalledWith(['traces', 'duration', '', ''])
  })

  it('ResultPanel shows "Exact" badge and correct answers', () => {
    const q = rwFillBlanks[0]
    const response = ['support', 'argument', '', 'survive', 'restore']
    const result = scoreObjective(q, response)
    render(<ResultPanel question={q} response={response} result={result} provider="none" />)
    expect(screen.getByText('Exact')).toBeInTheDocument()
    expect(screen.getByText('3 / 5')).toBeInTheDocument()
    const answers = screen.getByRole('region', { name: 'Correct answers' })
    for (const b of q.blanks) expect(within(answers).getAllByText(b.answer).length).toBeGreaterThan(0)
    expect(screen.getByRole('table')).toHaveTextContent('Correct answers')
  })

  it('picker shows 22 cards grouped in 3 sections', async () => {
    const mk = (id: string, total: number, max: number): Attempt => ({
      id,
      questionId: 'reorder-paragraphs-01',
      type: 'reorder-paragraphs',
      mode: 'practice',
      response: [],
      result: { method: 'exact', criteria: [], total, max },
      provider: 'none',
      createdAt: Date.now(),
    })
    await saveAttempt(mk('a1', 2, 3))
    await saveAttempt(mk('a2', 3, 3))

    render(
      <MemoryRouter>
        <PracticePicker />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Choose a question type' })).toBeInTheDocument()
    const sections = ['Speaking & Writing', 'Reading', 'Listening'].map((name) =>
      screen.getByRole('region', { name }),
    )
    const counts = sections.map((s) => within(s).getAllByRole('listitem').length)
    expect(counts).toEqual([9, 5, 8])

    const reading = sections[1]
    expect(within(reading).getAllByRole('link')).toHaveLength(5)
    expect(within(sections[2]).getAllByRole('link')).toHaveLength(8)
    expect(within(sections[2]).queryByText('Coming soon')).not.toBeInTheDocument()
    // All 22 types are live.
    expect(within(sections[0]).getAllByRole('link')).toHaveLength(9)
    expect(within(sections[0]).queryByText('Coming soon')).not.toBeInTheDocument()

    const ro = within(reading).getByRole('link', { name: /Re-order Paragraphs/ })
    expect(await within(ro).findByText('100%')).toBeInTheDocument() // best
    expect(within(ro).getByText('83%')).toBeInTheDocument() // average
    // No attempts, no stats.
    const mcs = within(reading).getByRole('link', { name: /Multiple Choice, Single Answer/ })
    expect(within(mcs).queryByText(/%/)).not.toBeInTheDocument()
  })
})
