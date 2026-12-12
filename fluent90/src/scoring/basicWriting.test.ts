import { getQuestions } from '../content'
import type { SummarizeSpokenText, SummarizeWrittenText, WriteEssay, WritingQuestion } from '../content/schema'
import type { ScoreResult } from '../domain/types'
import { BASIC_NOTICE, countWords, scoreWritingBasic, splitSentences } from './basicWriting'

const swt: SummarizeWrittenText = {
  id: 'summarize-written-text-99',
  type: 'summarize-written-text',
  difficulty: 1,
  passage: 'A passage about coral reefs.',
  keyPoints: [
    'Coral reefs support a quarter of marine species',
    'Rising sea temperatures cause coral bleaching',
    'Pollution from farms damages reefs',
    'Local protection helps reefs recover',
  ],
  modelAnswer: 'x',
}

const we: WriteEssay = {
  id: 'write-essay-99',
  type: 'write-essay',
  difficulty: 1,
  prompt: 'Should cities ban private cars from their centres?',
  keyPoints: ['Cars cause pollution and congestion in city centres', 'Public transport must improve before any ban'],
  modelAnswer: 'x',
}

const sst: SummarizeSpokenText = {
  id: 'summarize-spoken-text-99',
  type: 'summarize-spoken-text',
  difficulty: 1,
  audio: { script: 'A lecture about sleep and memory.' },
  keyPoints: ['Sleep helps the brain store memories', 'Students who sleep less remember less'],
  modelAnswer: 'x',
}

const crit = (r: ScoreResult, key: string) => {
  const c = r.criteria.find((c) => c.key === key)
  if (!c) throw new Error(`no criterion ${key}`)
  return c
}

/** n words of plausible text that touches the essay's key points, in paragraphs. */
function essayOf(n: number): string {
  const seed =
    'Cars cause pollution and congestion in city centres. However, public transport must improve before any ban. ' +
    'Many residents walk or cycle, and shops benefit when streets are quieter. Therefore councils should plan carefully. '
  const pool = seed.split(/\s+/).filter(Boolean)
  const words = Array.from({ length: n }, (_, i) => pool[i % pool.length])
  const third = Math.floor(n / 3)
  const paras = [words.slice(0, third), words.slice(third, 2 * third), words.slice(2 * third)]
  return paras.map((p) => p.join(' ')).join('\n\n').replace(/^./, (c) => c.toUpperCase()).replace(/[.,]?$/, '.')
}

describe('scoreWritingBasic', () => {
  it('uses basic method, the notice and Pearson maximums', () => {
    const r = scoreWritingBasic(swt, 'Coral reefs support many species.')
    expect(r.method).toBe('basic')
    expect(r.notice).toBe(BASIC_NOTICE)
    expect(BASIC_NOTICE).toBe('Basic scoring is a rough heuristic — add an AI provider in Settings for a real assessment')
    expect(r.criteria.map((c) => [c.key, c.max])).toEqual([
      ['content', 4],
      ['form', 1],
      ['grammar', 2],
      ['vocabulary', 2],
    ])
    expect(r.max).toBe(9)
    expect(scoreWritingBasic(we, '').max).toBe(26)
    expect(scoreWritingBasic(sst, '').max).toBe(12)
  })

  it('SWT two sentences → form 0 and total 0', () => {
    const r = scoreWritingBasic(
      swt,
      'Coral reefs support a quarter of marine species. Rising sea temperatures cause coral bleaching.',
    )
    expect(crit(r, 'form').score).toBe(0)
    expect(r.total).toBe(0)
    expect(r.criteria.every((c) => c.score === 0)).toBe(true)
  })

  it('SWT one 30-word sentence covering 3/4 key points → content 3', () => {
    const text =
      'Coral reefs support about a quarter of all marine species, but rising sea temperatures cause widespread coral bleaching, while pollution from farms further damages many reefs across the entire world.'
    expect(countWords(text)).toBe(30)
    const r = scoreWritingBasic(swt, text)
    expect(crit(r, 'form').score).toBe(1)
    expect(crit(r, 'content').score).toBe(3)
    expect(crit(r, 'grammar').score).toBe(2)
  })

  it('SWT form needs 5-75 words', () => {
    expect(crit(scoreWritingBasic(swt, 'Coral reefs are dying.'), 'form').score).toBe(0)
    const long = `Coral reefs ${'support marine species and '.repeat(20)}more.`
    expect(countWords(long)).toBeGreaterThan(75)
    expect(crit(scoreWritingBasic(swt, long), 'form').score).toBe(0)
  })

  it('SWT abbreviations and decimals do not split a sentence', () => {
    const text = 'Coral reefs, e.g. in Australia, support 25.5 per cent of marine species despite bleaching.'
    expect(crit(scoreWritingBasic(swt, text), 'form').score).toBe(1)
  })

  it('bracketed abbreviations, dotted initialisms and a.m./p.m. do not split a sentence', () => {
    const a = 'Prices rose (e.g. food) by 3.5% in the U.K. while wages fell.'
    const b = 'Officials said the U.S. economy grew at 9 a.m. today.'
    expect(splitSentences(a)).toHaveLength(1)
    expect(splitSentences(b)).toHaveLength(1)
    expect(splitSentences('Reefs host many species (e.g. turtles and sharks) and protect coasts until 5 p.m. daily.')).toHaveLength(1)
    const swtText = 'Coral reefs support many marine species (e.g. turtles) in the U.S. and elsewhere despite bleaching.'
    expect(crit(scoreWritingBasic(swt, swtText), 'form').score).toBe(1)
    // Real sentence breaks still split.
    expect(splitSentences('Reefs are dying. Action is needed.')).toHaveLength(2)
  })

  it('WE 250 words → form 2; 150 words → form 1; 400 → 0 and total 0', () => {
    const r250 = scoreWritingBasic(we, essayOf(250))
    expect(countWords(essayOf(250))).toBe(250)
    expect(crit(r250, 'form').score).toBe(2)
    expect(r250.total).toBeGreaterThan(0)
    expect(crit(scoreWritingBasic(we, essayOf(150)), 'form').score).toBe(1)
    const r400 = scoreWritingBasic(we, essayOf(400))
    expect(crit(r400, 'form').score).toBe(0)
    expect(r400.total).toBe(0)
    expect(crit(r400, 'content').feedback).toMatch(/Not scored because form scored 0/)
    expect(crit(r400, 'grammar').feedback).toBe('Not scored because form scored 0.')
  })

  it('WE with content 0 scores 0 everywhere', () => {
    const offTopic = Array.from({ length: 25 }, () => 'The weather was lovely during our holiday in the mountains.').join(' ')
    const r = scoreWritingBasic(we, offTopic)
    expect(crit(r, 'content').score).toBe(0)
    expect(r.total).toBe(0)
  })

  it('WE development rewards paragraphs and linking words', () => {
    const r = scoreWritingBasic(we, essayOf(250))
    const flat = scoreWritingBasic(we, essayOf(250).replace(/\n+/g, ' ').replace(/\b(however|therefore)\b/gi, 'and'))
    expect(crit(r, 'development').score).toBeGreaterThan(crit(flat, 'development').score)
  })

  it('SST 60 words → form 2', () => {
    const text = `Sleep helps the brain store memories, and ${'students who sleep less remember less '.repeat(8)}overall in most cases today.`
    expect(countWords(text)).toBe(60)
    expect(crit(scoreWritingBasic(sst, text), 'form').score).toBe(2)
    const t45 = text.split(' ').slice(0, 45).join(' ')
    expect(crit(scoreWritingBasic(sst, t45), 'form').score).toBe(1)
    const t30 = text.split(' ').slice(0, 30).join(' ')
    expect(crit(scoreWritingBasic(sst, t30), 'form').score).toBe(0)
  })

  it('spelling counts misspellings', () => {
    const dict = new Set('the lecturer said that sleep helps memory and students should rest well in harms'.split(' '))
    const clean = 'The lecturer said that sleep helps memory.'
    expect(crit(scoreWritingBasic(sst, clean, dict), 'spelling').score).toBe(2)
    expect(crit(scoreWritingBasic(sst, 'The lecturer siad that sleep helps memory.', dict), 'spelling').score).toBe(1)
    expect(crit(scoreWritingBasic(sst, 'Teh lecturer siad that sleep hepls memory.', dict), 'spelling').score).toBe(0)
    // Numbers, proper nouns mid-sentence, possessives, hyphenated words and curly apostrophes are fine.
    const tricky = 'The lecturer’s students in Germany should rest well-rested in 2024, and sleep isn’t memory.'
    expect(crit(scoreWritingBasic(sst, tricky, new Set([...dict, 'rested', 'is'])), 'spelling').score).toBe(2)
    // All-caps tokens (acronyms) are skipped.
    expect(crit(scoreWritingBasic(sst, 'COVID harms memory. OK, the lecturer said sleep helps memory.', dict), 'spelling').score).toBe(2)
    // Without a word list, spelling is not penalised.
    expect(crit(scoreWritingBasic(sst, 'Teh siad hepls.'), 'spelling').score).toBe(2)
  })

  it('grammar loses a point for missing capital/full stop and for a sentence over 60 words', () => {
    expect(crit(scoreWritingBasic(sst, 'sleep helps memory'), 'grammar').score).toBe(1)
    const long = `Sleep helps memory because ${'students rest and '.repeat(20)}learn.`
    expect(crit(scoreWritingBasic(sst, long), 'grammar').score).toBe(1)
    expect(crit(scoreWritingBasic(sst, long.toLowerCase().replace(/\.$/, '')), 'grammar').score).toBe(0)
  })

  it('vocabulary drops for repetitive text', () => {
    const varied = 'Sleep helps the brain store new memories, so students who rest properly tend to remember lectures better.'
    const repetitive = 'Sleep sleep sleep sleep memory memory memory memory sleep sleep memory memory sleep.'
    expect(crit(scoreWritingBasic(sst, varied), 'vocabulary').score).toBe(2)
    expect(crit(scoreWritingBasic(sst, repetitive), 'vocabulary').score).toBe(0)
  })

  it('empty text → total 0, no throw', () => {
    for (const q of [swt, we, sst] as WritingQuestion[]) {
      for (const text of ['', '   ', '\n\n\t ']) {
        const r = scoreWritingBasic(q, text, new Set(['a']))
        expect(r.total, q.type).toBe(0)
        expect(r.criteria.every((c) => c.score === 0)).toBe(true)
      }
    }
  })

  it('copes with extra whitespace, newlines and curly quotes', () => {
    const text = '  Coral   reefs support “a quarter” of marine\n\nspecies,  yet   rising sea temperatures cause  coral bleaching.  '
    const r = scoreWritingBasic(swt, text)
    expect(crit(r, 'form').score).toBe(1)
    expect(crit(r, 'content').score).toBe(2)
  })

  it('returns the model answer with the result', () => {
    expect(scoreWritingBasic(swt, 'Coral reefs matter.').modelAnswer).toBe('x')
  })
})

describe('bundled writing model answers', () => {
  const writing = [
    ...getQuestions('summarize-written-text'),
    ...getQuestions('write-essay'),
    ...getQuestions('summarize-spoken-text'),
  ] as WritingQuestion[]

  it('there are 5 of each writing type', () => {
    expect(getQuestions('summarize-written-text')).toHaveLength(5)
    expect(getQuestions('write-essay')).toHaveLength(5)
    expect(getQuestions('summarize-spoken-text')).toHaveLength(5)
  })

  it.each(writing.map((q) => [q.id, q] as const))('%s model answer scores form and content at max', (_, q) => {
    const r = scoreWritingBasic(q, q.modelAnswer)
    for (const key of ['form', 'content']) {
      const c = crit(r, key)
      expect(c.score, key).toBe(c.max)
    }
  })
})
