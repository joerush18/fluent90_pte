import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { readAloud } from '../../content/speaking/readAloud'
import type { Attempt } from '../../domain/types'
import { SPEECH_NOTICE } from '../../scoring/basicSpeaking'
import type { MockSession } from '../../storage/mockSessions'
import ScoreReport from './ScoreReport'

const session: MockSession = {
  id: 's',
  kind: 'full',
  itemIds: [readAloud[0].id],
  currentIndex: 1,
  startedAt: 1,
  finishedAt: 2,
  sectionDeadlines: {},
}
const attempt = (notice?: string): Attempt => ({
  id: 'a',
  questionId: readAloud[0].id,
  type: 'read-aloud',
  mode: 'mock',
  mockSessionId: 's',
  response: null,
  result: { method: 'basic', criteria: [], total: 1, max: 2, ...(notice ? { notice } : {}) },
  provider: 'none',
  createdAt: 1,
})
const show = (a: Attempt) =>
  render(
    <MemoryRouter>
      <ScoreReport session={session} attempts={[a]} />
    </MemoryRouter>,
  )

describe('ScoreReport', () => {
  it('labels the big number as an estimate', () => {
    show(attempt())
    expect(screen.getByRole('group', { name: 'Overall score' })).toHaveTextContent('Estimated overall')
  })

  it('marks the Speaking estimate limited when speech was not transcribed', () => {
    show(attempt(SPEECH_NOTICE))
    expect(screen.getByText('Speaking (limited — speech not transcribed)')).toBeInTheDocument()
  })

  it('does not mark it otherwise', () => {
    show(attempt())
    expect(screen.getByText('Speaking')).toBeInTheDocument()
    expect(screen.queryByText(/limited/)).not.toBeInTheDocument()
  })
})
