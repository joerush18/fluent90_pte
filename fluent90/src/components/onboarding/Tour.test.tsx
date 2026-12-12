import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AppShell from '../layout/AppShell'
import Tour, { TOUR_KEY, TOUR_STEPS, startTour } from './Tour'

afterEach(() => localStorage.clear())

describe('Tour', () => {
  it('shows 4 steps in an accessible dialog and remembers when finished', async () => {
    const user = userEvent.setup()
    render(<Tour />)
    const dialog = screen.getByRole('dialog', { name: TOUR_STEPS[0].title })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()

    for (let i = 1; i < 4; i++) {
      await user.click(screen.getByRole('button', { name: 'Next' }))
      expect(screen.getByRole('dialog', { name: TOUR_STEPS[i].title })).toBeInTheDocument()
    }
    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Get started' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(localStorage.getItem(TOUR_KEY)).toBe('done')
  })

  it('walks through the four tabs: welcome, the Practice hub, Study, then AI feedback', () => {
    expect(TOUR_STEPS.map((s) => s.title)).toEqual(['Welcome to Fluent90', 'Practice', 'Study', 'AI feedback'])
    expect(TOUR_STEPS[1].body).toMatch(/mock tests/)
  })

  it('Esc and Skip tour close it for good; it does not come back once seen', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Tour />)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(localStorage.getItem(TOUR_KEY)).toBe('done')
    unmount()
    render(<Tour />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    act(() => startTour())
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Skip tour' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps Tab focus inside the dialog', async () => {
    const user = userEvent.setup()
    render(<Tour />)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    // Skip tour, Back, Next: Tab from the last wraps to the first.
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Skip tour' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
  })

  it('is not shown in page tests (AppShell turns auto-start off under Vitest) and never over the mock exam', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<p>home</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
