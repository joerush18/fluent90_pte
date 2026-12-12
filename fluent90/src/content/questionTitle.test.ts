import { getQuestion, getQuestions } from '.'
import { questionTitle } from './questionTitle'

describe('questionTitle', () => {
  it('uses the first eight words of on-screen text and marks the cut', () => {
    expect(questionTitle(getQuestion('read-aloud-01')!)).toBe('Many desert plants survive long dry seasons by…')
  })

  it('prefers the prompt over the passage', () => {
    const q = getQuestion('reading-mc-single-01')!
    expect(q.type === 'reading-mc-single' && questionTitle(q).startsWith(q.prompt.split(/\s+/)[0])).toBe(true)
  })

  it('uses the chart title for Describe Image', () => {
    const q = getQuestion('describe-image-01')!
    expect(q.type === 'describe-image' && questionTitle(q)).toBe(q.type === 'describe-image' && q.chart.title.split(/\s+/).slice(0, 8).join(' ') + (q.chart.title.split(/\s+/).length > 8 ? '…' : ''))
  })

  it('keeps short text whole, without an ellipsis', () => {
    const q = { ...getQuestion('write-essay-01')!, prompt: 'Is homework useful?' } as Parameters<typeof questionTitle>[0]
    expect(questionTitle(q)).toBe('Is homework useful?')
  })

  it.each(['repeat-sentence', 'write-from-dictation', 'answer-short-question', 'listening-fill-blanks', 'highlight-incorrect-words'] as const)(
    'gives no title for %s, so the answer is not shown before you listen',
    (type) => {
      expect(questionTitle(getQuestions(type)[0])).toBe('')
    },
  )
})
