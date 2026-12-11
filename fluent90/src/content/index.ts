import type { QuestionTypeId } from '../domain/types'
import type { Question } from './schema'
import { rwFillBlanks } from './reading/rwFillBlanks'
import { readingMcMultiple } from './reading/readingMcMultiple'
import { reorderParagraphs } from './reading/reorderParagraphs'
import { readingFillBlanks } from './reading/readingFillBlanks'
import { readingMcSingle } from './reading/readingMcSingle'

const BANK: Partial<Record<QuestionTypeId, Question[]>> = {
  'rw-fill-blanks': rwFillBlanks,
  'reading-mc-multiple': readingMcMultiple,
  'reorder-paragraphs': reorderParagraphs,
  'reading-fill-blanks': readingFillBlanks,
  'reading-mc-single': readingMcSingle,
}

/** Types whose content is complete; later tasks add to this set. */
export const CONTENT_READY: Set<QuestionTypeId> = new Set([
  'rw-fill-blanks',
  'reading-mc-multiple',
  'reorder-paragraphs',
  'reading-fill-blanks',
  'reading-mc-single',
])

export function getQuestions(type: QuestionTypeId): Question[] {
  return BANK[type] ?? []
}

export function getQuestion(id: string): Question | undefined {
  for (const qs of Object.values(BANK)) {
    const found = qs?.find((q) => q.id === id)
    if (found) return found
  }
  return undefined
}

export function allQuestions(): Question[] {
  return Object.values(BANK).flatMap((qs) => qs ?? [])
}
