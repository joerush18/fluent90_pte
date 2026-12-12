import type { ComponentType } from 'react'
import type { QuestionTypeId } from '../domain/types'
import { CONTENT_READY } from '../content'
import ReadingFillBlanksView from './reading/ReadingFillBlanksView'
import ReadingMcView from './reading/ReadingMcView'
import ReorderParagraphsView from './reading/ReorderParagraphsView'
import RwFillBlanksView from './reading/RwFillBlanksView'
import type { QuestionViewProps } from './types'
import HighlightCorrectSummaryView from './listening/HighlightCorrectSummaryView'
import HighlightIncorrectWordsView from './listening/HighlightIncorrectWordsView'
import ListeningFillBlanksView from './listening/ListeningFillBlanksView'
import ListeningMcView from './listening/ListeningMcView'
import SelectMissingWordView from './listening/SelectMissingWordView'
import WriteFromDictationView from './listening/WriteFromDictationView'
import SummarizeSpokenTextView from './writing/SummarizeSpokenTextView'
import SummarizeWrittenTextView from './writing/SummarizeWrittenTextView'
import WriteEssayView from './writing/WriteEssayView'
import AnswerShortQuestionView from './speaking/AnswerShortQuestionView'
import DescribeImageView from './speaking/DescribeImageView'
import ReadAloudView from './speaking/ReadAloudView'
import RepeatSentenceView from './speaking/RepeatSentenceView'
import RespondToSituationView from './speaking/RespondToSituationView'
import RetellLectureView from './speaking/RetellLectureView'
import SummarizeGroupDiscussionView from './speaking/SummarizeGroupDiscussionView'

export type { QuestionViewProps } from './types'

/** One view per question type. */
export const QUESTION_VIEWS: Partial<Record<QuestionTypeId, ComponentType<QuestionViewProps<any>>>> = {
  'read-aloud': ReadAloudView,
  'repeat-sentence': RepeatSentenceView,
  'describe-image': DescribeImageView,
  'retell-lecture': RetellLectureView,
  'answer-short-question': AnswerShortQuestionView,
  'summarize-group-discussion': SummarizeGroupDiscussionView,
  'respond-to-situation': RespondToSituationView,
  'summarize-written-text': SummarizeWrittenTextView,
  'write-essay': WriteEssayView,
  'rw-fill-blanks': RwFillBlanksView,
  'reading-mc-multiple': ReadingMcView,
  'reorder-paragraphs': ReorderParagraphsView,
  'reading-fill-blanks': ReadingFillBlanksView,
  'reading-mc-single': ReadingMcView,
  'summarize-spoken-text': SummarizeSpokenTextView,
  'listening-mc-multiple': ListeningMcView,
  'listening-fill-blanks': ListeningFillBlanksView,
  'highlight-correct-summary': HighlightCorrectSummaryView,
  'listening-mc-single': ListeningMcView,
  'select-missing-word': SelectMissingWordView,
  'highlight-incorrect-words': HighlightIncorrectWordsView,
  'write-from-dictation': WriteFromDictationView,
}

/** A type can be practised once it has content and a screen. */
export function isTypeReady(type: QuestionTypeId): boolean {
  return CONTENT_READY.has(type) && QUESTION_VIEWS[type] != null
}
