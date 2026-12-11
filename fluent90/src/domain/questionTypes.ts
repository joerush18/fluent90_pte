import type { QuestionTypeId, Section, Skill } from './types'

type Def = {
  label: string
  short: string
  section: Section
  skills: Partial<Record<Skill, number>>
  scoring: 'exact' | 'writing' | 'speaking'
}

export const QUESTION_TYPES: Record<QuestionTypeId, Def> = {
  'read-aloud': { label: 'Read Aloud', short: 'RA', section: 'speaking-writing', skills: { speaking: 1, reading: 1 }, scoring: 'speaking' },
  'repeat-sentence': { label: 'Repeat Sentence', short: 'RS', section: 'speaking-writing', skills: { speaking: 1, listening: 1 }, scoring: 'speaking' },
  'describe-image': { label: 'Describe Image', short: 'DI', section: 'speaking-writing', skills: { speaking: 1 }, scoring: 'speaking' },
  'retell-lecture': { label: 'Re-tell Lecture', short: 'RL', section: 'speaking-writing', skills: { speaking: 1, listening: 1 }, scoring: 'speaking' },
  'answer-short-question': { label: 'Answer Short Question', short: 'ASQ', section: 'speaking-writing', skills: { speaking: 1, listening: 1 }, scoring: 'speaking' },
  'summarize-group-discussion': { label: 'Summarize Group Discussion', short: 'SGD', section: 'speaking-writing', skills: { speaking: 1, listening: 1 }, scoring: 'speaking' },
  'respond-to-situation': { label: 'Respond to a Situation', short: 'RTS', section: 'speaking-writing', skills: { speaking: 1 }, scoring: 'speaking' },
  'summarize-written-text': { label: 'Summarize Written Text', short: 'SWT', section: 'speaking-writing', skills: { writing: 1, reading: 1 }, scoring: 'writing' },
  'write-essay': { label: 'Write Essay', short: 'WE', section: 'speaking-writing', skills: { writing: 1 }, scoring: 'writing' },
  'rw-fill-blanks': { label: 'Reading & Writing: Fill in the Blanks', short: 'RWFIB', section: 'reading', skills: { reading: 1, writing: 1 }, scoring: 'exact' },
  'reading-mc-multiple': { label: 'Reading: Multiple Choice, Multiple Answers', short: 'MCM', section: 'reading', skills: { reading: 1 }, scoring: 'exact' },
  'reorder-paragraphs': { label: 'Re-order Paragraphs', short: 'RO', section: 'reading', skills: { reading: 1 }, scoring: 'exact' },
  'reading-fill-blanks': { label: 'Reading: Fill in the Blanks', short: 'RFIB', section: 'reading', skills: { reading: 1 }, scoring: 'exact' },
  'reading-mc-single': { label: 'Reading: Multiple Choice, Single Answer', short: 'MCS', section: 'reading', skills: { reading: 1 }, scoring: 'exact' },
  'summarize-spoken-text': { label: 'Summarize Spoken Text', short: 'SST', section: 'listening', skills: { writing: 1, listening: 1 }, scoring: 'writing' },
  'listening-mc-multiple': { label: 'Listening: Multiple Choice, Multiple Answers', short: 'LMCM', section: 'listening', skills: { listening: 1 }, scoring: 'exact' },
  'listening-fill-blanks': { label: 'Listening: Fill in the Blanks', short: 'LFIB', section: 'listening', skills: { listening: 1, writing: 1 }, scoring: 'exact' },
  'highlight-correct-summary': { label: 'Highlight Correct Summary', short: 'HCS', section: 'listening', skills: { listening: 1, reading: 1 }, scoring: 'exact' },
  'listening-mc-single': { label: 'Listening: Multiple Choice, Single Answer', short: 'LMCS', section: 'listening', skills: { listening: 1 }, scoring: 'exact' },
  'select-missing-word': { label: 'Select Missing Word', short: 'SMW', section: 'listening', skills: { listening: 1 }, scoring: 'exact' },
  'highlight-incorrect-words': { label: 'Highlight Incorrect Words', short: 'HIW', section: 'listening', skills: { listening: 1, reading: 1 }, scoring: 'exact' },
  'write-from-dictation': { label: 'Write from Dictation', short: 'WFD', section: 'listening', skills: { listening: 1, writing: 1 }, scoring: 'exact' },
}

const shared = { sectionShared: true } as const

export const TIMINGS: Record<QuestionTypeId, { prepSec?: number; responseSec?: number; sectionShared?: boolean }> = {
  'read-aloud': { prepSec: 35, responseSec: 40 },
  'repeat-sentence': { prepSec: 3, responseSec: 15 },
  'describe-image': { prepSec: 25, responseSec: 40 },
  'retell-lecture': { prepSec: 10, responseSec: 40 },
  'answer-short-question': { prepSec: 3, responseSec: 10 },
  'summarize-group-discussion': { prepSec: 10, responseSec: 120 },
  'respond-to-situation': { prepSec: 20, responseSec: 40 },
  'summarize-written-text': { responseSec: 600 },
  'write-essay': { responseSec: 1200 },
  'rw-fill-blanks': shared,
  'reading-mc-multiple': shared,
  'reorder-paragraphs': shared,
  'reading-fill-blanks': shared,
  'reading-mc-single': shared,
  'summarize-spoken-text': { responseSec: 600 },
  'listening-mc-multiple': shared,
  'listening-fill-blanks': shared,
  'highlight-correct-summary': shared,
  'listening-mc-single': shared,
  'select-missing-word': shared,
  'highlight-incorrect-words': shared,
  'write-from-dictation': shared,
}
