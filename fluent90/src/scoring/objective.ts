import type { Question, ScoreResult } from '../domain/types'
import { normalizeWord, tokenize } from './normalize'

function result(total: number, max: number): ScoreResult {
  return {
    method: 'exact',
    criteria: [{ key: 'correct', label: 'Correct answers', score: total, max }],
    total,
    max,
  }
}

function asNumbers(r: unknown): number[] {
  const arr = Array.isArray(r) ? r : typeof r === 'number' ? [r] : []
  return [...new Set(arr.filter((x): x is number => Number.isInteger(x)))]
}

function asStrings(r: unknown): string[] {
  return Array.isArray(r) ? r.map((x) => (typeof x === 'string' ? x : '')) : []
}

function scoreSingle(answers: number[], response: unknown): ScoreResult {
  const picked = asNumbers(response)
  return result(picked.length === 1 && answers.includes(picked[0]) ? 1 : 0, 1)
}

function scoreSelection(correct: number[], response: unknown): ScoreResult {
  const right = new Set(correct)
  let total = 0
  for (const i of asNumbers(response)) total += right.has(i) ? 1 : -1
  return result(Math.max(0, total), right.size)
}

function scoreBlanks(answers: string[], response: unknown): ScoreResult {
  const given = asStrings(response)
  const total = answers.filter((a, i) => {
    const g = normalizeWord(given[i] ?? '')
    return g !== '' && g === normalizeWord(a)
  }).length
  return result(total, answers.length)
}

function scoreOrder(correct: string[], response: unknown): ScoreResult {
  const given = asStrings(response)
  const pairs = new Set<string>()
  for (let i = 0; i < correct.length - 1; i++) pairs.add(`${correct[i]}\u0000${correct[i + 1]}`)
  let total = 0
  for (let i = 0; i < given.length - 1; i++) {
    const key = `${given[i]}\u0000${given[i + 1]}`
    if (pairs.delete(key)) total++
  }
  return result(total, Math.max(0, correct.length - 1))
}

function scoreDictation(sentence: string, response: unknown): ScoreResult {
  const target = tokenize(sentence).map(normalizeWord).filter(Boolean)
  const pool = new Map<string, number>()
  if (typeof response === 'string') {
    for (const w of tokenize(response).map(normalizeWord).filter(Boolean)) {
      pool.set(w, (pool.get(w) ?? 0) + 1)
    }
  }
  let total = 0
  for (const w of target) {
    const n = pool.get(w) ?? 0
    if (n > 0) {
      total++
      pool.set(w, n - 1)
    }
  }
  return result(total, target.length)
}

export function scoreObjective(q: Question, response: unknown): ScoreResult {
  switch (q.type) {
    case 'reading-mc-single':
    case 'listening-mc-single':
      return scoreSingle(q.answers, response)
    case 'highlight-correct-summary':
    case 'select-missing-word':
      return scoreSingle([q.answer], response)
    case 'reading-mc-multiple':
    case 'listening-mc-multiple':
      return scoreSelection(q.answers, response)
    case 'highlight-incorrect-words':
      return scoreSelection(q.incorrectIndices, response)
    case 'rw-fill-blanks':
      return scoreBlanks(q.blanks.map((b) => b.answer), response)
    case 'reading-fill-blanks':
    case 'listening-fill-blanks':
      return scoreBlanks(q.answers, response)
    case 'reorder-paragraphs':
      return scoreOrder(q.paragraphs.map((p) => p.id), response)
    case 'write-from-dictation':
      return scoreDictation(q.sentence, response)
    default:
      throw new Error(`not an exact type: ${(q as { type: string }).type}`)
  }
}
