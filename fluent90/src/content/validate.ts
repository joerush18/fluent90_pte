import { splitSentences } from '../scoring/basicWriting'
import { normalizeWord, tokenize } from '../scoring/normalize'
import { CHART_KINDS } from '../components/charts/ImageChart'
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

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string' && x.trim() !== '')
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Checks that a chart's data has the shape its kind needs (content is typed, but this guards casts and JSON). */
export function checkChart(chart: unknown, errs: string[]) {
  if (!isObj(chart)) return void errs.push('chart missing')
  const { kind, title, data } = chart
  if (typeof kind !== 'string' || !(CHART_KINDS as string[]).includes(kind)) return void errs.push(`unknown chart kind "${String(kind)}"`)
  if (typeof title !== 'string' || !title.trim()) errs.push('chart needs a title')
  if (!isObj(data)) return void errs.push('chart data missing')
  const bad = (m: string) => errs.push(`${kind} chart: ${m}`)
  switch (kind) {
    case 'bar':
    case 'line': {
      const { labels, series } = data
      if (!isStrArr(labels) || labels.length < 2 || labels.length > 12) return void bad('needs 2-12 labels')
      if (!Array.isArray(series) || series.length < 1 || series.length > 4) return void bad('needs 1-4 series')
      for (const s of series) {
        if (!isObj(s) || typeof s.name !== 'string' || !s.name.trim()) bad('series needs a name')
        else if (!Array.isArray(s.values) || s.values.length !== labels.length || !s.values.every(isNum))
          bad(`series "${s.name}" values must be ${labels.length} numbers`)
        else if (kind === 'bar' && s.values.some((v) => (v as number) < 0)) bad('bar values must not be negative')
      }
      break
    }
    case 'pie': {
      const { slices } = data
      if (!Array.isArray(slices) || slices.length < 2 || slices.length > 8) return void bad('needs 2-8 slices')
      if (!slices.every((x) => isObj(x) && typeof x.label === 'string' && isNum(x.value) && x.value > 0))
        return void bad('slices need a label and a positive value')
      const sum = slices.reduce((a, x) => a + (x.value as number), 0)
      if (Math.abs(sum - 100) > 1) bad(`slice values add up to ${sum}, not 100`)
      break
    }
    case 'table': {
      const { columns, rows } = data
      if (!isStrArr(columns) || columns.length < 2) return void bad('needs at least 2 columns')
      if (!Array.isArray(rows) || rows.length < 2) return void bad('needs at least 2 rows')
      rows.forEach((r, i) => {
        if (!Array.isArray(r) || r.length !== columns.length || !r.every((c) => typeof c === 'string'))
          bad(`row ${i} must have ${columns.length} cells`)
      })
      break
    }
    case 'process': {
      if (!isStrArr(data.steps) || data.steps.length < 3 || data.steps.length > 8) bad('needs 3-8 steps')
      break
    }
    case 'map': {
      const { areas } = data
      if (!Array.isArray(areas) || areas.length < 2 || areas.length > 14) return void bad('needs 2-14 areas')
      for (const a of areas) {
        if (!isObj(a) || typeof a.label !== 'string' || ![a.x, a.y, a.w, a.h].every(isNum)) {
          bad('areas need a label and numeric x, y, w, h')
          continue
        }
        const [x, y, w, h] = [a.x, a.y, a.w, a.h] as number[]
        if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 100 || y + h > 100) bad(`area "${a.label}" lies outside the 0-100 grid`)
        if (!['building', 'green', 'water', 'road', 'open'].includes(a.tone as string)) bad(`area "${a.label}" has an unknown tone`)
      }
      break
    }
  }
}

function checkSpokenTask(q: { keyPoints: string[]; modelAnswer: string }, min: number, max: number, errs: string[]) {
  if (q.keyPoints.filter((k) => k.trim()).length < 3) errs.push('needs at least 3 key points')
  const mw = wordCount(q.modelAnswer)
  if (mw < min || mw > max) errs.push(`model answer word count ${mw} outside ${min}-${max}`)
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
    case 'read-aloud': {
      const wc = wordCount(q.text)
      if (wc < 40 || wc > 60) errs.push(`text word count ${wc} outside 40-60`)
      break
    }
    case 'repeat-sentence': {
      checkAudio(q.audio, errs)
      const wc = wordCount(q.sentence)
      if (wc < 6 || wc > 14) errs.push(`sentence word count ${wc} outside 6-14`)
      if (normWords(q.sentence).join(' ') !== normWords(audioText(q.audio)).join(' '))
        errs.push('sentence does not match the audio')
      break
    }
    case 'answer-short-question': {
      checkAudio(q.audio, errs)
      const n = q.acceptedAnswers.length
      if (n < 1 || n > 3) errs.push(`expected 1-3 accepted answers, got ${n}`)
      for (const a of q.acceptedAnswers) {
        const w = wordCount(a)
        if (w < 1 || w > 3) errs.push(`accepted answer "${a}" must be short (1-3 words)`)
      }
      if (new Set(q.acceptedAnswers.map((a) => a.toLowerCase())).size !== n) errs.push('duplicate accepted answers')
      break
    }
    case 'describe-image': {
      checkChart(q.chart, errs)
      checkSpokenTask(q, 50, 110, errs)
      break
    }
    case 'retell-lecture': {
      checkAudio(q.audio, errs)
      const wc = wordCount(audioText(q.audio))
      if (wc < 150 || wc > 240) errs.push(`lecture word count ${wc} outside 150-240 (60-90 s)`)
      checkSpokenTask(q, 50, 110, errs)
      break
    }
    case 'summarize-group-discussion': {
      checkAudio(q.audio, errs)
      const speakers = new Set(q.audio.dialogue.map((t) => t.speaker)).size
      if (speakers !== 3) errs.push(`discussion needs 3 speakers, has ${speakers}`)
      const wc = wordCount(audioText(q.audio))
      if (wc < 230 || wc > 330) errs.push(`discussion word count ${wc} outside 230-330 (90-120 s)`)
      checkSpokenTask(q, 60, 160, errs)
      break
    }
    case 'respond-to-situation': {
      const wc = wordCount(q.situation)
      if (wc < 30 || wc > 90) errs.push(`situation word count ${wc} outside 30-90`)
      checkSpokenTask(q, 40, 110, errs)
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
