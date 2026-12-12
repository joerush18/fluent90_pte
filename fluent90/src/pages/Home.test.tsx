import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { saveSettings } from '../storage/settings'
import Home from './Home'

const page = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )

afterEach(() => localStorage.clear())

describe('Home', () => {
  it('has a hero, three entry cards and names the AI options', () => {
    page()
    expect(screen.getByRole('heading', { level: 1, name: 'Fluent90' })).toBeInTheDocument()
    expect(screen.getByText(/all 22 PTE Academic question types/i)).toBeInTheDocument()
    for (const [name, href] of [
      ['Practice', '/practice'],
      ['Mock test', '/mock'],
      ['Dashboard', '/dashboard'],
    ])
      expect(screen.getByRole('heading', { level: 3, name }).closest('a')).toHaveAttribute('href', href)
    expect(screen.getByText(/Gemini, Groq \(with Whisper\) or Ollama/)).toBeInTheDocument()
    expect(screen.getByText('basic scoring (no AI)')).toBeInTheDocument()
  })

  it('shows the active provider', () => {
    saveSettings({ provider: 'groq', ollamaUrl: 'http://localhost:11434' })
    page()
    expect(screen.getByText('Active:')).toHaveTextContent('Active: Groq')
  })
})
