import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

describe('App', () => {
  it('renders home and navigates to practice', async () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Fluent90' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Practice' }))
    expect(screen.getByRole('heading', { name: 'Choose a question type' })).toBeInTheDocument()
  })
})
