import { audioText } from '../../content/validate'
import type { Question } from '../../domain/types'
import { normalizeWord, tokenize } from '../../scoring/normalize'

export type ReviewRow = {
  label: string
  /** The correct answer for this row. */
  expected: string
  /** What the user gave, when it is meaningful to compare. */
  given?: string
  /** true correct, false wrong, null not marked individually. */
  ok: boolean | null
}

const strings = (r: unknown): string[] => (Array.isArray(r) ? r.map((x) => (typeof x === 'string' ? x : '')) : [])
const numbers = (r: unknown): number[] =>
  Array.isArray(r) ? r.filter((x): x is number => Number.isInteger(x)) : typeof r === 'number' ? [r] : []
const same = (a: string, b: string) => normalizeWord(a) === normalizeWord(b)

function blanks(answers: string[], response: unknown): ReviewRow[] {
  const given = strings(response)
  return answers.map((expected, i) => ({
    label: `Blank ${i + 1}`,
    expected,
    given: given[i] ?? '',
    ok: !!given[i] && same(given[i], expected),
  }))
}

function choices(options: string[], correct: number[], response: unknown): ReviewRow[] {
  const picked = new Set(numbers(response))
  const rows: ReviewRow[] = []
  options.forEach((text, i) => {
    const isCorrect = correct.includes(i)
    if (isCorrect) rows.push({ label: picked.has(i) ? 'Correct · selected' : 'Correct · missed', expected: text, ok: picked.has(i) })
    else if (picked.has(i)) rows.push({ label: 'Incorrect · selected', expected: text, ok: false })
  })
  return rows
}

/** Correct answers for a question, compared with the response where that makes sense. */
export function answerReview(q: Question, response: unknown): ReviewRow[] {
  switch (q.type) {
    case 'rw-fill-blanks':
      return blanks(q.blanks.map((b) => b.answer), response)
    case 'reading-fill-blanks':
    case 'listening-fill-blanks':
      return blanks(q.answers, response)
    case 'reading-mc-multiple':
    case 'reading-mc-single':
    case 'listening-mc-multiple':
    case 'listening-mc-single':
      return choices(q.options, q.answers, response)
    case 'highlight-correct-summary':
    case 'select-missing-word':
      return choices(q.options, [q.answer], response)
    case 'reorder-paragraphs':
      return q.paragraphs.map((p, i) => ({ label: `${i + 1}`, expected: p.text, ok: null }))
    case 'write-from-dictation':
      return [{ label: 'Sentence', expected: q.sentence, given: typeof response === 'string' ? response : '', ok: null }]
    case 'repeat-sentence':
      return [{ label: 'Sentence', expected: q.sentence, ok: null }]
    case 'answer-short-question':
      return [{ label: 'Accepted answers', expected: q.acceptedAnswers.join(' / '), ok: null }]
    case 'highlight-incorrect-words': {
      const shown = tokenize(q.displayed)
      const said = tokenize(audioText(q.audio))
      const picked = new Set(numbers(response))
      return q.incorrectIndices.map((i) => ({
        label: picked.has(i) ? 'Found' : 'Missed',
        expected: `${said[i]} (shown as “${shown[i]}”)`,
        ok: picked.has(i),
      }))
    }
    default:
      return []
  }
}
