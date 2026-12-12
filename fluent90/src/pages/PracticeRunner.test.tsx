import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { resetDbForTests } from '../storage/db'
import PracticeRunner, { scoringMessage } from './PracticeRunner'

vi.mock('../content', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../content')>()
  return {
    ...actual,
    getQuestions: (type: Parameters<typeof actual.getQuestions>[0]) =>
      type === 'reading-mc-single' ? actual.getQuestions(type).slice(0, 1) : actual.getQuestions(type),
  }
})

beforeEach(() => resetDbForTests())

describe('PracticeRunner', () => {
  it('hides "Next question" and disables navigation when a type has only one question', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/practice/reading-mc-single']}>
        <Routes>
          <Route path="/practice/:typeId" element={<PracticeRunner />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByText('Question 1 of 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    await user.click(screen.getAllByRole('radio')[0])
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next question' })).not.toBeInTheDocument()
  })

  it('the scoring message states the real worst-case wait', () => {
    expect(scoringMessage('none', 'write-essay')).toBe('Scoring…')
    expect(scoringMessage('gemini', 'write-essay')).toMatch(/up to 3 minutes/)
    expect(scoringMessage('groq', 'write-essay')).toMatch(/up to 3 minutes/)
    expect(scoringMessage('groq', 'read-aloud')).toMatch(/up to 5 minutes/)
  })
})
