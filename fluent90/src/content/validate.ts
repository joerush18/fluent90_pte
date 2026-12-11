import { splitSentences } from '../scoring/basicWriting'
import { normalizeWord, tokenize } from '../scoring/normalize'
import type { ListeningAudio, Question } from './schema'

const BLANK_RE = /\{\{(\d+)\}\}/g

export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

function blankIndices(passage: string): number[] {
  return [...passage.matchAll(BLANK_RE)].map((m) => Number(m[1]))
}

function checkBlankSequence(passage: string, expected: number, errs: string[]) {
  const idx = blankIndices(passage)
  if (idx.length !== expected) {
    errs.push(`blank count ${idx.length} in passage does not match ${expected} answers/blanks`)
    return
  }
  idx.forEach((n, i) => {
    if (n !== i) errs.push(`blank markers must run {{0}}..{{n}} in order (found {{${n}}} at position ${i})`)
  })
}

function checkMc(q: { options: string[]; answers: number[] }, multiple: boolean, errs: string[]) {
  const [minO, maxO] = multiple ? [5, 7] : [4, 5]
  if (q.options.length < minO || q.options.length > maxO)
    errs.push(`expected ${minO}-${maxO} options, got ${q.options.length}`)
  if (new Set(q.options).size !== q.options.length) errs.push('duplicate options')
  for (const a of q.answers)
    if (!Number.isInteger(a) || a < 0 || a >= q.options.length) errs.push(`answer index ${a} out of range`)
  if (new Set(q.answers).size !== q.answers.length) errs.push('duplicate answer indices')
  if (multiple) {
    if (q.answers.length < 2 || q.answers.length > 3) errs.push('multiple choice needs 2-3 answers')
  } else if (q.answers.length !== 1) errs.push('single choice needs exactly 1 answer')
}

/** Everything spoken in a recording, as one string. */
export function audioText(a: ListeningAudio): string {
  return 'script' in a ? a.script : a.dialogue.map((t) => t.text).join(' ')
}

const normWords = (s: string) => tokenize(s).map(normalizeWord).filter(Boolean)

function checkAudio(a: ListeningAudio, errs: string[]) {
  if ('dialogue' in a) {
    const speakers = new Set(a.dialogue.map((t) => t.speaker))
    if (speakers.size < 2 || speakers.size > 3) errs.push(`dialogue needs 2-3 speakers, has ${speakers.size}`)
    if (a.dialogue.some((t) => !t.text.trim())) errs.push('empty dialogue turn')
  } else if (!a.script.trim()) errs.push('empty audio script')
}

/** Lectures for the per-item listening types run roughly 40-90 seconds. */
function checkLectureLength(a: ListeningAudio, errs: string[]) {
  const wc = wordCount(audioText(a))
  if (wc < 100 || wc > 230) errs.push(`audio word count ${wc} outside 100-230`)
}

function checkChoice(q: { options: string[]; answer: number }, errs: string[]) {
  if (q.options.length < 3 || q.options.length > 5) errs.push(`expected 3-5 options, got ${q.options.length}`)
  if (new Set(q.options).size !== q.options.length) errs.push('duplicate options')
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)
    errs.push(`answer index ${q.answer} out of range`)
}

/** Returns error messages; an empty array means valid. */
export function validateQuestion(q: Question): string[] {
  const errs: string[] = []
  if (!new RegExp(`^${q.type}-\\d{2}$`).test(q.id)) errs.push(`id "${q.id}" must be formatted ${q.type}-NN`)
  if (![1, 2, 3].includes(q.difficulty)) errs.push('difficulty must be 1, 2 or 3')

  switch (q.type) {
    case 'rw-fill-blanks': {
      checkBlankSequence(q.passage, q.blanks.length, errs)
      const wc = wordCount(q.passage)
      if (wc < 120 || wc > 300) errs.push(`passage word count ${wc} outside 120-300`)
      q.blanks.forEach((b, i) => {
        if (b.options.length < 4 || b.options.length > 5) errs.push(`blank ${i}: expected 4-5 options`)
        if (!b.options.includes(b.answer)) errs.push(`blank ${i}: answer "${b.answer}" not in options`)
        if (new Set(b.options).size !== b.options.length) errs.push(`blank ${i}: duplicate options`)
      })
      break
    }
    case 'reading-fill-blanks': {
      checkBlankSequence(q.passage, q.answers.length, errs)
      q.answers.forEach((a, i) => {
        if (!q.bank.includes(a)) errs.push(`answer ${i} "${a}" not in bank`)
      })
      if (new Set(q.bank).size !== q.bank.length) errs.push('duplicate bank words')
      if (new Set(q.answers).size !== q.answers.length) errs.push('duplicate answers')
      const extra = q.bank.length - q.answers.length
      if (extra < 2 || extra > 3) errs.push(`bank needs 2-3 distractors, has ${extra}`)
      break
    }
    case 'reading-mc-single':
    case 'reading-mc-multiple': {
      const wc = wordCount(q.passage)
      if (wc < 110 || wc > 300) errs.push(`passage word count ${wc} outside 110-300`)
      if (!q.prompt.trim()) errs.push('missing prompt')
      checkMc(q, q.type === 'reading-mc-multiple', errs)
      break
    }
    case 'listening-mc-single':
    case 'listening-mc-multiple': {
      checkAudio(q.audio, errs)
      checkLectureLength(q.audio, errs)
      if (!q.prompt.trim()) errs.push('missing prompt')
      checkMc(q, q.type === 'listening-mc-multiple', errs)
      break
    }
    case 'highlight-correct-summary':
    case 'select-missing-word': {
      checkAudio(q.audio, errs)
      checkLectureLength(q.audio, errs)
      checkChoice(q, errs)
      break
    }
    case 'listening-fill-blanks': {
      checkAudio(q.audio, errs)
      checkLectureLength(q.audio, errs)
      checkBlankSequence(q.transcript, q.answers.length, errs)
      q.answers.forEach((a, i) => {
        if (tokenize(a).length !== 1) errs.push(`answer ${i} "${a}" must be a single word`)
      })
      const filled = q.transcript.replace(BLANK_RE, (_, n) => q.answers[Number(n)] ?? '')
      if (normWords(filled).join(' ') !== normWords(audioText(q.audio)).join(' '))
        errs.push('transcript with answers filled in does not match the audio')
      break
    }
    case 'highlight-incorrect-words': {
      checkAudio(q.audio, errs)
      checkLectureLength(q.audio, errs)
      const shown = tokenize(q.displayed)
      const spoken = tokenize(audioText(q.audio))
      if (shown.length !== spoken.length) {
        errs.push(`displayed word count ${shown.length} does not match audio word count ${spoken.length}`)
        break
      }
      const n = q.incorrectIndices.length
      if (n < 2 || n > 4) errs.push(`expected 2-4 incorrect words, got ${n}`)
      if (new Set(q.incorrectIndices).size !== n) errs.push('duplicate incorrect indices')
      const listed = new Set(q.incorrectIndices)
      for (const i of q.incorrectIndices) {
        if (!Number.isInteger(i) || i < 0 || i >= shown.length) errs.push(`incorrect index ${i} outside displayed text`)
        else if (normalizeWord(shown[i]) === normalizeWord(spoken[i]))
          errs.push(`index ${i} "${shown[i]}" is the same word in the audio`)
      }
      shown.forEach((w, i) => {
        if (!listed.has(i) && normalizeWord(w) !== normalizeWord(spoken[i]))
          errs.push(`word ${i} "${w}" differs from the audio ("${spoken[i]}") but is not listed`)
      })
      break
    }
    case 'write-from-dictation': {
      checkAudio(q.audio, errs)
      const wc = wordCount(q.sentence)
      if (wc < 8 || wc > 14) errs.push(`sentence word count ${wc} outside 8-14`)
      if (normWords(q.sentence).join(' ') !== normWords(audioText(q.audio)).join(' '))
        errs.push('sentence does not match the audio')
      break
    }
    case 'summarize-spoken-text': {
      checkAudio(q.audio, errs)
      const wc = wordCount(audioText(q.audio))
      if (wc < 200 || wc > 300) errs.push(`lecture word count ${wc} outside 200-300`)
      if (q.keyPoints.filter((k) => k.trim()).length < 3) errs.push('needs at least 3 key points')
      const mw = wordCount(q.modelAnswer)
      if (mw < 50 || mw > 70) errs.push(`model answer word count ${mw} outside 50-70`)
      break
    }
    case 'summarize-written-text': {
      const wc = wordCount(q.passage)
      if (wc < 200 || wc > 300) errs.push(`passage word count ${wc} outside 200-300`)
      const kp = q.keyPoints.filter((k) => k.trim()).length
      if (kp < 3 || kp > 5) errs.push(`expected 3-5 key points, got ${kp}`)
      const mw = wordCount(q.modelAnswer)
      if (mw < 25 || mw > 60) errs.push(`model answer word count ${mw} outside 25-60`)
      if (splitSentences(q.modelAnswer).length !== 1) errs.push('model answer must be one sentence')
      break
    }
    case 'write-essay': {
      if (!q.prompt.trim()) errs.push('missing prompt')
      if (q.keyPoints.filter((k) => k.trim()).length < 3) errs.push('needs at least 3 key points')
      const mw = wordCount(q.modelAnswer)
      if (mw < 200 || mw > 300) errs.push(`model essay word count ${mw} outside 200-300`)
      break
    }
    case 'reorder-paragraphs': {
      const n = q.paragraphs.length
      if (n < 4 || n > 5) errs.push(`expected 4-5 paragraphs, got ${n}`)
      if (new Set(q.paragraphs.map((p) => p.id)).size !== n) errs.push('duplicate paragraph ids')
      break
    }
  }
  return errs
}

/** Cross-question checks (id uniqueness) plus each question's own errors. */
export function validateBank(qs: Question[]): string[] {
  const errs: string[] = []
  const seen = new Set<string>()
  for (const q of qs) {
    if (seen.has(q.id)) errs.push(`duplicate id ${q.id}`)
    seen.add(q.id)
    for (const e of validateQuestion(q)) errs.push(`${q.id}: ${e}`)
  }
  return errs
}
