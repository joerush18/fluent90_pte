import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { resetDbForTests } from '../storage/db'
import PracticeRunner, { practicePath, scoringMessage } from './PracticeRunner'

vi.mock('../content', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../content')>()
  return {
    ...actual,
    getQuestions: (type: Parameters<typeof actual.getQuestions>[0]) =>
      type === 'reading-mc-single' ? actual.getQuestions(type).slice(0, 1) : actual.getQuestions(type),
  }
})

beforeEach(() => resetDbForTests())

function Probe() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <p data-testid="path">{pathname}</p>
      <button type="button" onClick={() => navigate(-1)}>
        Browser back
      </button>
    </>
  )
}

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice/:typeId" element={<PracticeRunner />} />
        <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
      </Routes>
      <Probe />
    </MemoryRouter>,
  )

describe('practice addresses', () => {
  it('builds module and question paths', () => {
    expect(practicePath('read-aloud')).toBe('/practice/read-aloud')
    expect(practicePath('read-aloud', 'read-aloud-03')).toBe('/practice/read-aloud/read-aloud-03')
  })

  it('opens the question named in the path', () => {
    at('/practice/read-aloud/read-aloud-03')
    expect(screen.getByText('Question 3 of 8')).toBeInTheDocument()
  })

  it('redirects an old ?q link to the path form', () => {
    at('/practice/read-aloud?q=read-aloud-03')
    expect(screen.getByTestId('path')).toHaveTextContent('/practice/read-aloud/read-aloud-03')
    expect(screen.getByText('Question 3 of 8')).toBeInTheDocument()
  })

  it('opens the first question for an unknown id', () => {
    at('/practice/read-aloud/nope')
    expect(screen.getByText('Question 1 of 8')).toBeInTheDocument()
  })

  it('Next pushes history, so Back returns to the previous question', async () => {
    const user = userEvent.setup()
    at('/practice/read-aloud/read-aloud-01')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('path')).toHaveTextContent('/practice/read-aloud/read-aloud-02')
    await user.click(screen.getByRole('button', { name: 'Browser back' }))
    expect(screen.getByText('Question 1 of 8')).toBeInTheDocument()
  })

  it('links back to the module page with a 44px tap target', () => {
    at('/practice/read-aloud/read-aloud-02')
    const back = screen.getByRole('link', { name: 'Back to Read Aloud' })
    expect(back).toHaveAttribute('href', '/practice/read-aloud')
    expect(back.className).toContain('min-h-[44px]')
    expect(back.className).toContain('text-slate-600')
  })
})

describe('PracticeRunner', () => {
  it('hides "Next question" and disables navigation when a type has only one question', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/practice/reading-mc-single']}>
        <Routes>
          <Route path="/practice/:typeId" element={<PracticeRunner />} />
          <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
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
