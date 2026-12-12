import 'fake-indexeddb/auto'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

vi.mock('../../audio/tts', () => ({
  speak: vi.fn(() => Promise.resolve()),
  speakDialogue: vi.fn(() => Promise.resolve()),
  cancelSpeech: vi.fn(),
}))

import { speak, speakDialogue } from '../../audio/tts'
import { resetDbForTests } from '../../storage/db'
import { listAttempts } from '../../storage/attempts'
import { scoreObjective } from '../../scoring/objective'
import { tokenize } from '../../scoring/normalize'
import { writeFromDictation } from '../../content/listening/writeFromDictation'
import { highlightIncorrectWords } from '../../content/listening/highlightIncorrectWords'
import { listeningMcSingle } from '../../content/listening/listeningMcSingle'
import { listeningMcMultiple } from '../../content/listening/listeningMcMultiple'
import { listeningFillBlanks } from '../../content/listening/listeningFillBlanks'
import { highlightCorrectSummary } from '../../content/listening/highlightCorrectSummary'
import { selectMissingWord } from '../../content/listening/selectMissingWord'
import { CONTENT_READY } from '../../content'
import { isTypeReady } from '../registry'
import PracticeRunner from '../../pages/PracticeRunner'
import ListeningMcView from './ListeningMcView'
import ListeningFillBlanksView from './ListeningFillBlanksView'
import HighlightCorrectSummaryView from './HighlightCorrectSummaryView'
import SelectMissingWordView from './SelectMissingWordView'

beforeEach(async () => {
  await resetDbForTests()
  localStorage.clear()
})
afterEach(() => vi.clearAllMocks())

function runner(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice/:typeId" element={<PracticeRunner />} />
          <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Listening screens', () => {
  it('WFD input then submit scores by word match', async () => {
    const user = userEvent.setup()
    const q = writeFromDictation[0]
    runner(`/practice/write-from-dictation?q=${q.id}`)
    await waitFor(() => expect(speak).toHaveBeenCalledWith((q.audio as { script: string }).script, expect.anything()))

    const words = tokenize(q.sentence)
    // Drop the last word and add a wrong one: one word short of full marks.
    const typed = [...words.slice(0, -1), 'banana'].join(' ')
    await user.type(screen.getByRole('textbox', { name: 'Your answer' }), typed)
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByText(`${words.length - 1} / ${words.length}`)).toBeInTheDocument()
    await waitFor(async () => expect(await listAttempts({ type: 'write-from-dictation' })).toHaveLength(1))
    const [a] = await listAttempts({ type: 'write-from-dictation' })
    expect(a.response).toBe(typed)
    expect(screen.getByRole('textbox', { name: 'Your answer' })).toBeDisabled()
  })

  it('HIW clicking words toggles selection and scores +1/−1', async () => {
    const user = userEvent.setup()
    const q = highlightIncorrectWords[0]
    runner(`/practice/highlight-incorrect-words?q=${q.id}`)
    const buttons = within(screen.getByRole('group', { name: 'Transcript' })).getAllByRole('button')
    expect(buttons).toHaveLength(tokenize(q.displayed).length)

    const [right1, right2] = q.incorrectIndices
    const wrong = [...buttons.keys()].find((i) => !q.incorrectIndices.includes(i))!

    // Toggle a word on and off again.
    await user.click(buttons[wrong])
    expect(buttons[wrong]).toHaveAttribute('aria-pressed', 'true')
    await user.click(buttons[wrong])
    expect(buttons[wrong]).toHaveAttribute('aria-pressed', 'false')

    await user.click(buttons[right1])
    await user.click(buttons[right2])
    await user.click(buttons[wrong])
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    // +1 +1 −1
    expect(await screen.findByText(`1 / ${q.incorrectIndices.length}`)).toBeInTheDocument()
    await waitFor(async () => expect(await listAttempts({ type: 'highlight-incorrect-words' })).toHaveLength(1))
    const [a] = await listAttempts({ type: 'highlight-incorrect-words' })
    expect(a.response).toEqual([right1, right2, wrong].sort((x, y) => x - y))
    expect(scoreObjective(q, a.response).total).toBe(1)

    // After submit, words are marked and locked.
    expect(buttons[right1]).toHaveAttribute('data-mark', 'correct')
    expect(buttons[wrong]).toHaveAttribute('data-mark', 'wrong')
    for (const i of q.incorrectIndices.slice(2)) expect(buttons[i]).toHaveAttribute('data-mark', 'missed')
    expect(buttons[right1]).toBeDisabled()
  })

  it('strict mode hides the replay button', async () => {
    const q = listeningMcSingle[0]
    const { unmount } = render(<ListeningMcView question={q} strict disabled={false} onSubmit={() => {}} />)
    expect(await screen.findByText('Audio finished')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Replay' })).not.toBeInTheDocument()
    unmount()

    render(<ListeningMcView question={q} strict={false} disabled={false} onSubmit={() => {}} />)
    expect(await screen.findByRole('button', { name: 'Replay' })).toBeInTheDocument()
  })

  it('dialogue audio is played with speakDialogue', async () => {
    const q = listeningMcMultiple.find((x) => 'dialogue' in x.audio)!
    render(<ListeningMcView question={q} strict={false} disabled={false} onSubmit={() => {}} />)
    await waitFor(() => expect(speakDialogue).toHaveBeenCalledTimes(1))
    expect(speak).not.toHaveBeenCalled()
  })

  it('LMCM returns sorted original indices', async () => {
    const user = userEvent.setup()
    const q = listeningMcMultiple[0]
    const onSubmit = vi.fn()
    render(<ListeningMcView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    for (const i of [...q.answers].reverse()) await user.click(screen.getByRole('checkbox', { name: q.options[i] }))
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onSubmit).toHaveBeenCalledWith([...q.answers].sort((a, b) => a - b))
  })

  it('LFIB typed answers produce response string[]', async () => {
    const user = userEvent.setup()
    const q = listeningFillBlanks[0]
    const onSubmit = vi.fn()
    render(<ListeningFillBlanksView question={q} strict={false} disabled={false} onSubmit={onSubmit} />)
    const inputs = screen.getAllByRole('textbox')
    expect(inputs).toHaveLength(q.answers.length)
    await user.type(screen.getByRole('textbox', { name: 'Blank 1' }), q.answers[0])
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onSubmit).toHaveBeenCalledWith([q.answers[0], ...q.answers.slice(1).map(() => '')])
  })

  it('HCS and SMW return the picked original index', async () => {
    const user = userEvent.setup()
    const h = highlightCorrectSummary[0]
    const onH = vi.fn()
    const { unmount } = render(<HighlightCorrectSummaryView question={h} strict={false} disabled={false} onSubmit={onH} />)
    await user.click(screen.getByRole('radio', { name: h.options[h.answer] }))
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onH).toHaveBeenCalledWith([h.answer])
    expect(scoreObjective(h, onH.mock.calls[0][0]).total).toBe(1)
    unmount()

    const s = selectMissingWord[0]
    const onS = vi.fn()
    render(<SelectMissingWordView question={s} strict={false} disabled={false} onSubmit={onS} />)
    await user.click(screen.getByRole('radio', { name: s.options[s.answer] }))
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(onS).toHaveBeenCalledWith([s.answer])
  })

  it('all eight listening types are ready', () => {
    const ready = [
      'listening-mc-multiple',
      'listening-fill-blanks',
      'highlight-correct-summary',
      'listening-mc-single',
      'select-missing-word',
      'highlight-incorrect-words',
      'write-from-dictation',
    ] as const
    for (const t of ready) expect(isTypeReady(t), t).toBe(true)
    expect(CONTENT_READY.has('summarize-spoken-text')).toBe(true)
    expect(isTypeReady('summarize-spoken-text')).toBe(true)
  })
})
