import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { saveAttempt } from '../storage/attempts'
import { resetDbForTests } from '../storage/db'
import PracticePicker from './PracticePicker'

beforeEach(() => resetDbForTests())

it('leaves attempts a mock recorded empty out of the averages', async () => {
  const mk = (id: string, total: number, auto?: true) =>
    saveAttempt({
      id,
      questionId: 'reorder-paragraphs-01',
      type: 'reorder-paragraphs',
      mode: 'mock',
      response: [],
      result: { method: 'exact', criteria: [], total, max: 4 },
      provider: 'none',
      createdAt: Date.now(),
      ...(auto ? { auto } : {}),
    })
  await mk('a1', 4)
  await mk('a2', 2)
  await mk('a3', 0, true)
  render(
    <MemoryRouter>
      <PracticePicker />
    </MemoryRouter>,
  )
  const card = screen.getByRole('link', { name: /Re-order Paragraphs/ })
  expect(await within(card).findByText('75%')).toBeInTheDocument() // average of 100% and 50%
  expect(within(card).getByText('2')).toBeInTheDocument() // attempts
})
