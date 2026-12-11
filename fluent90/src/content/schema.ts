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

export type ListeningAudio =
  | { script: string }
  | { dialogue: { speaker: number; text: string }[] }

export type ListeningMultiple = QuestionBase & {
  type: 'listening-mc-multiple'
  audio: ListeningAudio
  prompt: string
  options: string[]
  answers: number[]
}

export type ListeningSingle = QuestionBase & {
  type: 'listening-mc-single'
  audio: ListeningAudio
  prompt: string
  options: string[]
  answers: number[]
}

export type ListeningFillBlanks = QuestionBase & {
  type: 'listening-fill-blanks'
  audio: ListeningAudio
  /** Blanks are marked {{0}}..{{n}} */
  transcript: string
  answers: string[]
}

export type HighlightCorrectSummary = QuestionBase & {
  type: 'highlight-correct-summary'
  audio: ListeningAudio
  options: string[]
  answer: number
}

export type SelectMissingWord = QuestionBase & {
  type: 'select-missing-word'
  audio: ListeningAudio
  options: string[]
  answer: number
}

export type HighlightIncorrectWords = QuestionBase & {
  type: 'highlight-incorrect-words'
  audio: ListeningAudio
  displayed: string
  /** Positions in tokenize(displayed) */
  incorrectIndices: number[]
}

export type WriteFromDictation = QuestionBase & {
  type: 'write-from-dictation'
  audio: ListeningAudio
  sentence: string
}

export type ListeningObjectiveQuestion =
  | ListeningMultiple
  | ListeningSingle
  | ListeningFillBlanks
  | HighlightCorrectSummary
  | SelectMissingWord
  | HighlightIncorrectWords
  | WriteFromDictation

export type SummarizeSpokenText = QuestionBase & {
  type: 'summarize-spoken-text'
  /** A 200-300 word lecture. */
  audio: ListeningAudio
  /** Ideas a good summary covers; used by the scorer and shown as a model outline. */
  keyPoints: string[]
  /** A 50-70 word model summary. */
  modelAnswer: string
}

export type SummarizeWrittenText = QuestionBase & {
  type: 'summarize-written-text'
  /** A 200-300 word academic passage. */
  passage: string
  /** 3-5 ideas a good summary covers; used by the scorer and shown after scoring. */
  keyPoints: string[]
  /** A one-sentence model summary of 25-60 words. */
  modelAnswer: string
}

export type WriteEssay = QuestionBase & {
  type: 'write-essay'
  prompt: string
  /** Ideas a strong essay addresses; used by the scorer and shown after scoring. */
  keyPoints: string[]
  /** A 200-300 word model essay, paragraphs separated by blank lines. */
  modelAnswer: string
}

export type WritingQuestion = SummarizeWrittenText | WriteEssay | SummarizeSpokenText

// Later content tasks add their variants to this union.
export type Question = ReadingQuestion | ListeningObjectiveQuestion | SummarizeWrittenText | WriteEssay | SummarizeSpokenText
