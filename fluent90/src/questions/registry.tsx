import type { ComponentType } from 'react'
import type { QuestionTypeId } from '../domain/types'
import { CONTENT_READY } from '../content'
import ReadingFillBlanksView from './reading/ReadingFillBlanksView'
import ReadingMcView from './reading/ReadingMcView'
import ReorderParagraphsView from './reading/ReorderParagraphsView'
import RwFillBlanksView from './reading/RwFillBlanksView'
import type { QuestionViewProps } from './types'

export type { QuestionViewProps } from './types'

/** One view per question type; later tasks add entries. */
export const QUESTION_VIEWS: Partial<Record<QuestionTypeId, ComponentType<QuestionViewProps<any>>>> = {
  'rw-fill-blanks': RwFillBlanksView,
  'reading-mc-multiple': ReadingMcView,
  'reorder-paragraphs': ReorderParagraphsView,
  'reading-fill-blanks': ReadingFillBlanksView,
  'reading-mc-single': ReadingMcView,
}

/** A type can be practised once it has content and a screen. */
export function isTypeReady(type: QuestionTypeId): boolean {
  return CONTENT_READY.has(type) && QUESTION_VIEWS[type] != null
}
