import type { Question } from './schema'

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
