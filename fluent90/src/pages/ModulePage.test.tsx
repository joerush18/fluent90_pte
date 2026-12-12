import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { STUDY_NOTES } from '../content/studyNotes'
import { saveAttempt } from '../storage/attempts'
import { resetDbForTests } from '../storage/db'
import ModulePage from './ModulePage'

beforeEach(() => resetDbForTests())

function Path() {
  return <p data-testid="path">{useLocation().pathname}</p>
}

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice/:typeId" element={<ModulePage />} />
        <Route path="*" element={<Path />} />
      </Routes>
    </MemoryRouter>,
  )

describe('ModulePage', () => {
  it('shows what the task is about, a study link and the numbered questions', () => {
    at('/practice/read-aloud')
    expect(screen.getByRole('heading', { level: 1, name: 'Read Aloud' })).toBeInTheDocument()
    expect(screen.getByText(STUDY_NOTES['read-aloud'].tests)).toBeInTheDocument()
    expect(screen.getByText(STUDY_NOTES['read-aloud'].timing!)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Study notes' })).toHaveAttribute('href', '/study/read-aloud')
    expect(screen.getByRole('link', { name: 'All question types' })).toHaveAttribute('href', '/practice')
    const list = screen.getByRole('list', { name: 'Questions' })
    const rows = within(list).getAllByRole('link')
    expect(rows).toHaveLength(8)
    rows.forEach((r, i) => expect(r).toHaveAttribute('href', `/practice/read-aloud/read-aloud-0${i + 1}`))
    expect(rows[0]).toHaveAccessibleName(/^Question 1/)
  })

  it('starts with question 1', () => {
    at('/practice/read-aloud')
    expect(screen.getByRole('link', { name: 'Start with question 1' })).toHaveAttribute('href', '/practice/read-aloud/read-aloud-01')
  })

  it('opens a random question', async () => {
    const user = userEvent.setup()
    at('/practice/read-aloud')
    await user.click(screen.getByRole('button', { name: 'Random question' }))
    expect(screen.getByTestId('path').textContent).toMatch(/^\/practice\/read-aloud\/read-aloud-0[1-8]$/)
  })

  it('shows your best score on questions you have tried', async () => {
    const mk = (id: string, total: number) =>
      saveAttempt({
        id,
        questionId: 'read-aloud-02',
        type: 'read-aloud',
        mode: 'practice',
        response: '',
        result: { method: 'exact', criteria: [], total, max: 4 },
        provider: 'none',
        createdAt: Date.now(),
      })
    await mk('a1', 1)
    await mk('a2', 3)
    at('/practice/read-aloud')
    const rows = within(screen.getByRole('list', { name: 'Questions' })).getAllByRole('link')
    expect(await within(rows[1]).findByText('Best 75%')).toBeInTheDocument()
    expect(within(rows[0]).queryByText(/Best/)).toBeNull()
  })

  it('sends an old ?q link on to that question', () => {
    at('/practice/read-aloud?q=read-aloud-03')
    expect(screen.getByTestId('path')).toHaveTextContent('/practice/read-aloud/read-aloud-03')
  })

  it('says so for an unknown question type', () => {
    at('/practice/nope')
    expect(screen.getByRole('heading', { name: 'Question type not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All question types' })).toHaveAttribute('href', '/practice')
  })
})
