import type { WritingQuestion } from '../content/schema'
import type { CriterionScore, ScoreResult } from '../domain/types'

/**
 * Offline heuristic scoring for the three writing tasks (SWT, WE, SST).
 * Criteria and maximums follow Pearson's published rubric; the judgements are
 * rough approximations meant to give useful practice feedback without an AI.
 */

export const BASIC_NOTICE = 'Basic scoring is a rough heuristic — add an AI provider in Settings for a real assessment'

type Key = 'content' | 'form' | 'development' | 'grammar' | 'range' | 'vocabulary' | 'spelling'

const LABELS: Record<Key, string> = {
  content: 'Content',
  form: 'Form',
  development: 'Development, structure & coherence',
  grammar: 'Grammar',
  range: 'General linguistic range',
  vocabulary: 'Vocabulary',
  spelling: 'Spelling',
}

/** Criteria and maximums per type, in display order. */
const RUBRIC: Record<WritingQuestion['type'], [Key, number][]> = {
  'summarize-written-text': [
    ['content', 4],
    ['form', 1],
    ['grammar', 2],
    ['vocabulary', 2],
  ],
  'write-essay': [
    ['content', 6],
    ['form', 2],
    ['development', 6],
    ['grammar', 2],
    ['range', 6],
    ['vocabulary', 2],
    ['spelling', 2],
  ],
  'summarize-spoken-text': [
    ['content', 4],
    ['form', 2],
    ['grammar', 2],
    ['vocabulary', 2],
    ['spelling', 2],
  ],
}

const STOPWORDS = new Set(
  (
    'a an the and or but nor so yet for of to in on at by with from into onto about as than then that this these those ' +
    'is are was were be been being am do does did done has have had having will would shall should can could may might must ' +
    'it its they them their there here he she his her we our you your i me my not no also very more most much many some ' +
    'any all each which who whom whose what when where why how such only just both either neither while if because ' +
    'over under before after between through during up down out off again further once one two'
  ).split(' '),
)

const LINKERS = [
  'however', 'moreover', 'furthermore', 'therefore', 'consequently', 'nevertheless', 'nonetheless', 'although',
  'whereas', 'thus', 'hence', 'firstly', 'secondly', 'thirdly', 'finally', 'in addition', 'in conclusion',
  'to conclude', 'on the other hand', 'for example', 'for instance', 'as a result', 'in contrast', 'similarly',
  'additionally', 'meanwhile', 'instead', 'overall', 'in summary', 'despite', 'admittedly', 'ultimately',
  'in particular', 'by contrast', 'on balance', 'as well as', 'not only',
]

/** Abbreviations whose full stop does not end a sentence. */
const ABBREVIATIONS = new Set(['e.g.', 'i.e.', 'etc.', 'mr.', 'mrs.', 'ms.', 'dr.', 'prof.', 'vs.', 'approx.', 'no.', 'st.', 'cf.', 'a.m.', 'p.m.'])

/** True if a token ending in "." is an abbreviation or a dotted initialism (U.K., U.S.A.), not a sentence end. */
function isAbbreviation(token: string): boolean {
  const t = token.replace(/^["'(\[]+/, '').replace(/["')\],]+$/, '')
  return ABBREVIATIONS.has(t.toLowerCase()) || /^(\p{L}\.){2,}$/u.test(t)
}

/** Straighten curly quotes and normalise line endings. */
function clean(text: string): string {
  return text
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/\r\n?/g, '\n')
}

const hasWordChar = (t: string) => /[\p{L}\p{N}]/u.test(t)

/** Words as PTE counts them: whitespace-separated tokens containing a letter or digit. */
export function countWords(text: string): number {
  return clean(text).split(/\s+/).filter(hasWordChar).length
}

const bare = (t: string) => t.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')

/** Sentences, split at . ! ? followed by whitespace (abbreviations excepted). */
export function splitSentences(text: string): string[] {
  const tokens = clean(text).split(/\s+/).filter(Boolean)
  const sentences: string[][] = []
  let cur: string[] = []
  tokens.forEach((t, i) => {
    cur.push(t)
    const ends = /[.!?]["')\]]*$/.test(t) && !isAbbreviation(t)
    if (ends || i === tokens.length - 1) {
      if (cur.some(hasWordChar)) sentences.push(cur)
      cur = []
    }
  })
  return sentences.map((s) => s.join(' '))
}

/** Very small suffix stripper so "damages"/"damaged"/"damage" match. */
function stem(w: string): string {
  let s = w.replace(/'s$/, '')
  if (s.length > 4 && s.endsWith('ies')) return s.slice(0, -3) + 'y'
  for (const suf of ['ing', 'ed', 'es', 's', 'ly']) {
    if (s.length - suf.length >= 3 && s.endsWith(suf)) {
      s = s.slice(0, -suf.length)
      break
    }
  }
  return s.replace(/e$/, '')
}

const contentWords = (text: string) =>
  clean(text)
    .split(/[\s\-/]+/)
    .map(bare)
    .filter((w) => w && !STOPWORDS.has(w))

/** Fraction of key points that the response covers (at least half of each point's keywords). */
export function keyPointCoverage(keyPoints: string[], text: string): { covered: number; total: number } {
  const have = new Set(contentWords(text).map(stem))
  const points = keyPoints.filter((k) => k.trim())
  let covered = 0
  for (const kp of points) {
    const keys = [...new Set(contentWords(kp).map(stem))]
    if (keys.length && keys.filter((k) => have.has(k)).length / keys.length >= 0.5) covered++
  }
  return { covered, total: points.length }
}

/** Type-token ratio; for longer texts the average over 50-word windows (MATTR), so length does not drag it down. */
function typeTokenRatio(text: string): number {
  const words = clean(text).split(/\s+/).map(bare).filter(Boolean)
  if (words.length === 0) return 0
  const W = 50
  if (words.length <= W) return new Set(words).size / words.length
  let sum = 0
  for (let i = 0; i + W <= words.length; i++) sum += new Set(words.slice(i, i + W)).size / W
  return sum / (words.length - W + 1)
}

const CONTRACTIONS: Record<string, string> = { "can't": 'can', "won't": 'will', "shan't": 'shall' }

/** Words from the response that are not in the dictionary (numbers and mid-sentence proper nouns are skipped). */
export function misspelledWords(text: string, dictionary: ReadonlySet<string>, extra: ReadonlySet<string> = new Set()): string[] {
  const out: string[] = []
  for (const sentence of splitSentences(text)) {
    sentence.split(/\s+/).forEach((token, ti) => {
      token.split(/[-–—/]+/).forEach((part, pi) => {
        const raw = part.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '').replace(/^'+|'+$/g, '')
        if (!raw || /\p{N}/u.test(raw)) return
        // A capitalised word that does not start the sentence is treated as a proper noun.
        if ((ti > 0 || pi > 0) && /^\p{Lu}/u.test(raw)) return
        // All-caps tokens are acronyms (OK, COVID, UNESCO).
        if (raw.length > 1 && raw === raw.toUpperCase() && /\p{Lu}/u.test(raw)) return
        let w = raw.toLowerCase()
        if (CONTRACTIONS[w]) w = CONTRACTIONS[w]
        else w = w.replace(/'s$/, '').replace(/n't$/, '').replace(/'(re|ve|ll|d|m)$/, '')
        if (w.includes("'")) w = w.replace(/'/g, '')
        if (!w || dictionary.has(w) || extra.has(w)) return
        out.push(raw)
      })
    })
  }
  return out
}

/** The criteria (key, label, maximum) for a writing type, shared by the basic and AI scorers. */
export function writingCriteria(type: WritingQuestion['type']): { key: Key; label: string; max: number }[] {
  return RUBRIC[type].map(([key, max]) => ({ key, label: LABELS[key], max }))
}

function formScore(type: WritingQuestion['type'], words: number, sentences: number): number {
  switch (type) {
    case 'summarize-written-text':
      return sentences === 1 && words >= 5 && words <= 75 ? 1 : 0
    case 'write-essay':
      if (words >= 200 && words <= 300) return 2
      return (words >= 120 && words <= 199) || (words >= 301 && words <= 380) ? 1 : 0
    case 'summarize-spoken-text':
      if (words >= 50 && words <= 70) return 2
      return (words >= 40 && words <= 49) || (words >= 71 && words <= 100) ? 1 : 0
  }
}

/** Deterministic form score and its feedback, used by the AI scorer to override the model's form judgement. */
export function writingForm(type: WritingQuestion['type'], text: string): { score: number; feedback: string } {
  const body = clean(typeof text === 'string' ? text : '').trim()
  const words = countWords(body)
  const sentences = splitSentences(body).length
  return {
    score: formScore(type, words, sentences),
    feedback: `${words} word${words === 1 ? '' : 's'}${type === 'summarize-written-text' ? `, ${sentences} sentence${sentences === 1 ? '' : 's'}` : ''}. Target: ${FORM_TARGET[type]}.`,
  }
}

const FORM_TARGET: Record<WritingQuestion['type'], string> = {
  'summarize-written-text': 'one sentence of 5–75 words',
  'write-essay': '200–300 words',
  'summarize-spoken-text': '50–70 words',
}

/** Words used in the question itself are accepted by the spell check (names, technical terms). */
function sourceWords(q: WritingQuestion): Set<string> {
  const src =
    q.type === 'summarize-written-text'
      ? q.passage
      : q.type === 'write-essay'
        ? q.prompt
        : 'script' in q.audio
          ? q.audio.script
          : q.audio.dialogue.map((t) => t.text).join(' ')
  return new Set(
    clean(`${src} ${q.keyPoints.join(' ')}`)
      .split(/[\s\-/]+/)
      .map((w) => bare(w).replace(/'s$/, ''))
      .filter(Boolean),
  )
}

export function scoreWritingBasic(q: WritingQuestion, text: string, dictionary?: ReadonlySet<string>): ScoreResult {
  const body = clean(typeof text === 'string' ? text : '').trim()
  const words = countWords(body)
  const sentences = splitSentences(body)
  const scores = {} as Record<Key, { score: number; feedback: string }>
  const rubric = RUBRIC[q.type]
  const maxOf = (k: Key) => rubric.find(([key]) => key === k)?.[1] ?? 0

  // Form
  scores.form = writingForm(q.type, body)
  const form = scores.form.score

  // Content
  const { covered, total } = keyPointCoverage(q.keyPoints, body)
  const content = total ? Math.round((covered / total) * maxOf('content')) : 0
  scores.content = { score: content, feedback: `Covers about ${covered} of ${total} key points.` }

  // Grammar
  let grammar = maxOf('grammar')
  const notes: string[] = []
  if (!/^["'(]?\p{Lu}/u.test(body) || !/[.!?]["')\]]*$/.test(body)) {
    grammar -= 1
    notes.push('Start with a capital letter and end with a full stop.')
  }
  if (sentences.some((s) => countWords(s) > 60)) {
    grammar -= 1
    notes.push('At least one sentence runs over 60 words; split or tighten it.')
  }
  scores.grammar = { score: Math.max(0, grammar), feedback: notes.join(' ') || 'No basic punctuation problems found.' }

  // Vocabulary and range (type-token ratio)
  const ttr = typeTokenRatio(body)
  const lexical = (max: number) => (ttr > 0.6 ? max : ttr >= 0.45 ? max / 2 : 0)
  const ttrNote = ttr > 0.6 ? 'Good variety of words.' : 'Repetitive wording; vary your vocabulary.'
  scores.vocabulary = { score: lexical(maxOf('vocabulary')), feedback: ttrNote }
  scores.range = { score: lexical(maxOf('range')), feedback: ttrNote }

  // Development & coherence
  const paragraphs = body.split(/\n+/).filter((p) => hasWordChar(p)).length
  const lower = ` ${body.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ')} `
  const linkers = LINKERS.filter((l) => lower.includes(` ${l} `)).length
  const paraPts = paragraphs >= 3 ? 3 : paragraphs === 2 ? 1 : 0
  const linkPts = linkers >= 4 ? 3 : linkers >= 2 ? 2 : linkers === 1 ? 1 : 0
  scores.development = {
    score: paraPts + linkPts,
    feedback: `${paragraphs} paragraph${paragraphs === 1 ? '' : 's'}, ${linkers} linking expression${linkers === 1 ? '' : 's'}. Aim for at least 3 paragraphs and clear linking words.`,
  }

  // Spelling
  const maxSpell = maxOf('spelling')
  if (dictionary) {
    const wrong = misspelledWords(body, dictionary, sourceWords(q))
    scores.spelling = {
      score: maxSpell - Math.min(maxSpell, wrong.length),
      feedback: wrong.length ? `Possible misspellings: ${[...new Set(wrong)].slice(0, 8).join(', ')}.` : 'No spelling errors found.',
    }
  } else {
    scores.spelling = { score: maxSpell, feedback: 'Spelling was not checked.' }
  }

  // Gates: an empty answer, an SWT with wrong form, or an essay with no form or content scores nothing.
  const zeroAll =
    words === 0 ||
    (q.type === 'summarize-written-text' && form === 0) ||
    (q.type === 'write-essay' && (form === 0 || content === 0))

  const gated = (key: Key): string => {
    const own = scores[key].feedback
    if (!zeroAll || words === 0 || key === 'form') return own
    if (key === 'content') return content > 0 ? `${own} Not scored because form scored 0.` : own
    return `Not scored because ${form === 0 ? 'form' : 'content'} scored 0.`
  }

  const criteria: CriterionScore[] = rubric.map(([key, max]) => ({
    key,
    label: LABELS[key],
    score: zeroAll ? 0 : scores[key].score,
    max,
    feedback: gated(key),
  }))

  return {
    method: 'basic',
    criteria,
    total: criteria.reduce((a, c) => a + c.score, 0),
    max: rubric.reduce((a, [, m]) => a + m, 0),
    notice: BASIC_NOTICE,
    modelAnswer: q.modelAnswer,
  }
}
