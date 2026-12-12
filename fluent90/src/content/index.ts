import type { QuestionTypeId } from '../domain/types'
import type { Question } from './schema'
import { rwFillBlanks } from './reading/rwFillBlanks'
import { readingMcMultiple } from './reading/readingMcMultiple'
import { reorderParagraphs } from './reading/reorderParagraphs'
import { readingFillBlanks } from './reading/readingFillBlanks'
import { readingMcSingle } from './reading/readingMcSingle'
import { listeningMcMultiple } from './listening/listeningMcMultiple'
import { listeningFillBlanks } from './listening/listeningFillBlanks'
import { highlightCorrectSummary } from './listening/highlightCorrectSummary'
import { listeningMcSingle } from './listening/listeningMcSingle'
import { selectMissingWord } from './listening/selectMissingWord'
import { highlightIncorrectWords } from './listening/highlightIncorrectWords'
import { writeFromDictation } from './listening/writeFromDictation'
import { summarizeSpokenText } from './listening/summarizeSpokenText'
import { summarizeWrittenText } from './writing/summarizeWrittenText'
import { writeEssay } from './writing/writeEssay'
import { readAloud } from './speaking/readAloud'
import { repeatSentence } from './speaking/repeatSentence'
import { describeImage } from './speaking/describeImage'
import { retellLecture } from './speaking/retellLecture'
import { answerShortQuestion } from './speaking/answerShortQuestion'
import { summarizeGroupDiscussion } from './speaking/summarizeGroupDiscussion'
import { respondToSituation } from './speaking/respondToSituation'

const BANK: Partial<Record<QuestionTypeId, Question[]>> = {
  'read-aloud': readAloud,
  'repeat-sentence': repeatSentence,
  'describe-image': describeImage,
  'retell-lecture': retellLecture,
  'answer-short-question': answerShortQuestion,
  'summarize-group-discussion': summarizeGroupDiscussion,
  'respond-to-situation': respondToSituation,
  'summarize-written-text': summarizeWrittenText,
  'write-essay': writeEssay,
  'rw-fill-blanks': rwFillBlanks,
  'reading-mc-multiple': readingMcMultiple,
  'reorder-paragraphs': reorderParagraphs,
  'reading-fill-blanks': readingFillBlanks,
  'reading-mc-single': readingMcSingle,
  'summarize-spoken-text': summarizeSpokenText,
  'listening-mc-multiple': listeningMcMultiple,
  'listening-fill-blanks': listeningFillBlanks,
  'highlight-correct-summary': highlightCorrectSummary,
  'listening-mc-single': listeningMcSingle,
  'select-missing-word': selectMissingWord,
  'highlight-incorrect-words': highlightIncorrectWords,
  'write-from-dictation': writeFromDictation,
}

/** Types whose content is complete: all 22. */
export const CONTENT_READY: Set<QuestionTypeId> = new Set([
  'read-aloud',
  'repeat-sentence',
  'describe-image',
  'retell-lecture',
  'answer-short-question',
  'summarize-group-discussion',
  'respond-to-situation',
  'summarize-written-text',
  'write-essay',
  'rw-fill-blanks',
  'reading-mc-multiple',
  'reorder-paragraphs',
  'reading-fill-blanks',
  'reading-mc-single',
  'summarize-spoken-text',
  'listening-mc-multiple',
  'listening-fill-blanks',
  'highlight-correct-summary',
  'listening-mc-single',
  'select-missing-word',
  'highlight-incorrect-words',
  'write-from-dictation',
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
