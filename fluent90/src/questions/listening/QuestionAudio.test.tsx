import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import QuestionAudio from './QuestionAudio'

const question = { id: 'q1', type: 'write-from-dictation' as const, audio: { script: 'A short sentence.' } }
const hint = /Can't hear the recording/

afterEach(() => localStorage.clear())

describe('Gemini voice hint', () => {
  it('points practice users at the Gemini voice setting', () => {
    render(<MemoryRouter><QuestionAudio question={question} strict={false} /></MemoryRouter>)
    expect(screen.getByText(hint)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Turn on the Gemini voice' })).toHaveAttribute('href', '/settings')
  })

  it('stays hidden in the mock test and once the voice is on', () => {
    const { unmount } = render(<MemoryRouter><QuestionAudio question={question} strict /></MemoryRouter>)
    expect(screen.queryByText(hint)).toBeNull()
    unmount()
    localStorage.setItem('fluent90.settings', JSON.stringify({ geminiVoice: true, geminiKey: 'k' }))
    render(<MemoryRouter><QuestionAudio question={question} strict={false} /></MemoryRouter>)
    expect(screen.queryByText(hint)).toBeNull()
  })

  it('renders without a router (no link) instead of crashing', () => {
    render(<QuestionAudio question={question} strict={false} />)
    expect(screen.queryByRole('link')).toBeNull()
  })
})
