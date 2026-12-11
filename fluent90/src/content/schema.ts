import type { QuestionBase } from '../domain/types'

export type RwFillBlanks = QuestionBase & {
  type: 'rw-fill-blanks'
  /** Blanks are marked {{0}}..{{n}} */
  passage: string
  blanks: { options: string[]; answer: string }[]
}

export type ReadingMultiple = QuestionBase & {
  type: 'reading-mc-multiple'
  passage: string
  prompt: string
  options: string[]
  answers: number[]
}

export type ReadingSingle = QuestionBase & {
  type: 'reading-mc-single'
  passage: string
  prompt: string
  options: string[]
  answers: number[]
}

export type ReorderParagraphs = QuestionBase & {
  type: 'reorder-paragraphs'
  /** In correct order; the UI shuffles. */
  paragraphs: { id: string; text: string }[]
}

export type ReadingFillBlanks = QuestionBase & {
  type: 'reading-fill-blanks'
  /** Blanks are marked {{0}}..{{n}} */
  passage: string
  bank: string[]
  answers: string[]
}

export type ReadingQuestion =
  | RwFillBlanks
  | ReadingMultiple
  | ReadingSingle
  | ReorderParagraphs
  | ReadingFillBlanks

// Later content tasks add their variants to this union.
export type Question = ReadingQuestion
