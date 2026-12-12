import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('../audio/tts', () => ({
  speak: vi.fn(() => Promise.resolve()),
  speakDialogue: vi.fn(() => Promise.resolve()),
  cancelSpeech: vi.fn(),
}))

import { writeFromDictation } from '../content/listening/writeFromDictation'
import { readingMcSingle } from '../content/reading/readingMcSingle'
import { readAloud } from '../content/speaking/readAloud'
import { writeEssay } from '../content/writing/writeEssay'
import { QUESTION_VIEWS } from './registry'

const View = (type: keyof typeof QUESTION_VIEWS) => QUESTION_VIEWS[type]!

describe('submitSignal (mock exam)', () => {
  it('a reading view submits its current answer exactly once', async () => {
    const user = userEvent.setup()
    const q = readingMcSingle[0]
    const V = View('reading-mc-single')
    const onSubmit = vi.fn()
    const { rerender } = render(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={0} />)
    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull()
    await user.click(screen.getByLabelText(q.options[2]))
    expect(onSubmit).not.toHaveBeenCalled()
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={1} />)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith([2])
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={2} />)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('a listening view submits once', async () => {
    const user = userEvent.setup()
    const q = writeFromDictation[0]
    const V = View('write-from-dictation')
    const onSubmit = vi.fn()
    const { rerender } = render(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={5} />)
    await user.type(screen.getByLabelText('Your answer'), 'some words')
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={6} />)
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={7} />)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('some words')
  })

  it('a writing view submits what was typed once, with no Submit button', async () => {
    const user = userEvent.setup()
    const q = writeEssay[0]
    const V = View('write-essay')
    const onSubmit = vi.fn()
    const { rerender } = render(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={0} />)
    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull()
    await user.type(screen.getByLabelText('Your response'), 'Half an essay')
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={1} />)
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={2} />)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('Half an essay')
  })

  it('a speaking view signalled during preparation submits an empty response once', () => {
    const q = readAloud[0]
    const V = View('read-aloud')
    const onSubmit = vi.fn()
    const { rerender } = render(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={0} />)
    expect(screen.queryByRole('button', { name: 'Start now' })).toBeNull()
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={1} />)
    rerender(<V question={q} strict disabled={false} onSubmit={onSubmit} submitSignal={2} />)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ transcript: '', durationSec: 0 })
  })
})
