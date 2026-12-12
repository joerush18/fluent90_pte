import { QUESTION_TYPES } from '../domain/questionTypes'
import type { QuestionTypeId, Section } from '../domain/types'
import type { MockSession } from '../storage/mockSessions'

export type MockKind = MockSession['kind']

/**
 * One stretch of the test. A section with a shared clock is split where the clock
 * does not apply: in Speaking & Writing it covers speaking only (SWT and WE keep
 * their own item timers), and in Listening it starts after SST (which has its own).
 * A section has at most one timed block, so its deadline is stored under the section id.
 */
export type BlueprintBlock = { section: Section; items: [QuestionTypeId, number][]; timeLimitSec?: number }

/** The full test in exam order. */
export const FULL_BLUEPRINT: BlueprintBlock[] = [
  {
    section: 'speaking-writing',
    timeLimitSec: 35 * 60,
    items: [
      ['read-aloud', 6],
      ['repeat-sentence', 10],
      ['describe-image', 4],
      ['retell-lecture', 2],
      ['answer-short-question', 5],
      ['summarize-group-discussion', 2],
      ['respond-to-situation', 2],
    ],
  },
  {
    section: 'speaking-writing',
    items: [
      ['summarize-written-text', 2],
      ['write-essay', 1],
    ],
  },
  {
    section: 'reading',
    timeLimitSec: 30 * 60,
    items: [
      ['rw-fill-blanks', 5],
      ['reading-mc-multiple', 2],
      ['reorder-paragraphs', 2],
      ['reading-fill-blanks', 4],
      ['reading-mc-single', 2],
    ],
  },
  { section: 'listening', items: [['summarize-spoken-text', 1]] },
  {
    section: 'listening',
    timeLimitSec: 43 * 60,
    items: [
      ['listening-mc-multiple', 2],
      ['listening-fill-blanks', 2],
      ['highlight-correct-summary', 2],
      ['listening-mc-single', 2],
      ['select-missing-word', 2],
      ['highlight-incorrect-words', 2],
      ['write-from-dictation', 3],
    ],
  },
]

export const MOCK_KINDS: { kind: MockKind; title: string }[] = [
  { kind: 'full', title: 'Full mock test' },
  { kind: 'speaking-writing', title: 'Speaking & Writing' },
  { kind: 'reading', title: 'Reading' },
  { kind: 'listening', title: 'Listening' },
]

/** Sectional tests are the matching section of the full blueprint alone. */
export function blueprintFor(kind: MockKind): BlueprintBlock[] {
  return kind === 'full' ? FULL_BLUEPRINT : FULL_BLUEPRINT.filter((b) => b.section === kind)
}

/** The block a question type belongs to (each type is in exactly one). */
export function blockOf(type: QuestionTypeId): BlueprintBlock {
  return FULL_BLUEPRINT.find((b) => b.items.some(([t]) => t === type))!
}

export const sectionOf = (type: QuestionTypeId): Section => QUESTION_TYPES[type].section

export const needsMicrophone = (kind: MockKind) => kind === 'full' || kind === 'speaking-writing'

/** How many questions a mock of this kind holds. */
export const itemCount = (kind: MockKind) => blueprintFor(kind).reduce((n, b) => n + b.items.reduce((m, [, c]) => m + c, 0), 0)
