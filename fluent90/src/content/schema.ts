import type { ChartSpec } from '../components/charts/ImageChart'
import type { QuestionBase } from '../domain/types'

export type { ChartSpec } from '../components/charts/ImageChart'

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

export type ReadAloud = QuestionBase & {
  type: 'read-aloud'
  /** 40-60 words of academic text. */
  text: string
}

export type RepeatSentence = QuestionBase & {
  type: 'repeat-sentence'
  audio: ListeningAudio
  /** 6-14 words (3-9 seconds); identical to the audio. */
  sentence: string
}

export type DescribeImage = QuestionBase & {
  type: 'describe-image'
  chart: ChartSpec
  /** Facts a good description mentions; checkable against the chart data. */
  keyPoints: string[]
  modelAnswer: string
}

export type RetellLecture = QuestionBase & {
  type: 'retell-lecture'
  /** A 60-90 second lecture. */
  audio: ListeningAudio
  keyPoints: string[]
  modelAnswer: string
}

export type AnswerShortQuestion = QuestionBase & {
  type: 'answer-short-question'
  audio: ListeningAudio
  /** 1-3 accepted short answers, e.g. ["seven", "7"]. */
  acceptedAnswers: string[]
}

export type SummarizeGroupDiscussion = QuestionBase & {
  type: 'summarize-group-discussion'
  /** A three-speaker discussion of about 90-120 seconds. */
  audio: { dialogue: { speaker: number; text: string }[] }
  keyPoints: string[]
  modelAnswer: string
}

export type RespondToSituation = QuestionBase & {
  type: 'respond-to-situation'
  /** Shown as text and also spoken. */
  situation: string
  keyPoints: string[]
  modelAnswer: string
}

export type SpeakingQuestion =
  | ReadAloud
  | RepeatSentence
  | DescribeImage
  | RetellLecture
  | AnswerShortQuestion
  | SummarizeGroupDiscussion
  | RespondToSituation

export type Question = ReadingQuestion | ListeningObjectiveQuestion | WritingQuestion | SpeakingQuestion
