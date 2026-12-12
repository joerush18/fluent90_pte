import { afterEach, describe, expect, it, vi } from 'vitest'
import { answerShortQuestion } from '../content/speaking/answerShortQuestion'
import { readAloud } from '../content/speaking/readAloud'
import { summarizeWrittenText } from '../content/writing/summarizeWrittenText'
import { writeEssay } from '../content/writing/writeEssay'
import { scoreAttempt } from '../scoring/scoreAttempt'
import type { Settings } from '../storage/settings'
import { AI_TIMEOUT_MS, getProvider, type AiScoreRequest } from './provider'
import { parseAiScoreResult } from './schema'

const KEY = 'SECRET-KEY-1234567890'
const gemini: Settings = { provider: 'gemini', geminiKey: KEY, ollamaUrl: 'http://localhost:11434' }
const groq: Settings = { provider: 'groq', groqKey: KEY, ollamaUrl: 'http://localhost:11434' }
const ollama: Settings = { provider: 'ollama', ollamaUrl: 'http://localhost:11434' }

const req: AiScoreRequest = {
  typeId: 'summarize-written-text',
  prompt: 'Passage text',
  response: 'A one sentence summary.',
  criteria: [
    { key: 'content', label: 'Content', max: 4, rubric: 'r' },
    { key: 'form', label: 'Form', max: 1, rubric: 'r' },
  ],
}

const aiJson = (scores: Record<string, number>) =>
  JSON.stringify({
    criteria: Object.entries(scores).map(([key, score]) => ({ key, score, feedback: `fb ${key}` })),
    overallFeedback: 'Well done overall.',
  })

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const geminiBody = (text: string) => json({ candidates: [{ content: { parts: [{ text }] } }] })
const groqBody = (text: string) => json({ choices: [{ message: { content: text } }] })
const ollamaBody = (text: string) => json({ message: { content: text } })

function mockFetch(...responses: (Response | Error | (() => Response | Promise<Response>))[]) {
  const fn = vi.fn(async (..._args: [RequestInfo | URL, RequestInit?]) => {
    void _args
    const next = responses.length > 1 ? responses.shift()! : responses[0]
    if (next instanceof Error) throw next
    return typeof next === 'function' ? next() : next.clone()
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// A 250-word, five-sentence essay (form 2).
const essay = Array.from({ length: 5 }, () => `${'word '.repeat(49)}end.`).join('\n\n')
const weScores = { content: 5, form: 0, development: 5, grammar: 2, range: 5, vocabulary: 2, spelling: 2 }

describe('AI providers', () => {
  it('gemini scoreText parses valid JSON into AiScoreResult', async () => {
    const f = mockFetch(geminiBody(aiJson({ content: 3, form: 1 })))
    const r = await getProvider(gemini).scoreText(req)
    expect(r.overallFeedback).toBe('Well done overall.')
    expect(r.criteria).toEqual([
      { key: 'content', label: 'Content', score: 3, max: 4, feedback: 'fb content' },
      { key: 'form', label: 'Form', score: 1, max: 1, feedback: 'fb form' },
    ])
    const [url, init] = f.mock.calls[0]
    expect(String(url)).toMatch(/^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/[^/]+:generateContent$/)
    expect(String(url)).not.toContain(KEY)
    expect(new Headers(init?.headers).get('x-goog-api-key')).toBe(KEY)
    const body = JSON.parse(String(init?.body))
    expect(body.generationConfig.responseMimeType).toBe('application/json')
    expect(JSON.stringify(body)).toContain('experienced PTE Academic examiner')
    expect(JSON.stringify(body)).toContain('Return only JSON matching this schema')
  })

  it('gemini scoreAudio sends the recording inline', async () => {
    const f = mockFetch(geminiBody(aiJson({ content: 3, form: 1 })))
    await getProvider(gemini).scoreAudio!({ ...req, audio: new Blob(['abc'], { type: 'audio/webm;codecs=opus' }) })
    const parts = JSON.parse(String(f.mock.calls[0][1]?.body)).contents[0].parts
    expect(parts).toContainEqual({ inline_data: { mime_type: 'audio/webm', data: btoa('abc') } })
  })

  it('invalid JSON twice → basic result with notice', async () => {
    const f = mockFetch(geminiBody('not json at all'))
    const q = summarizeWrittenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, gemini)
    expect(f).toHaveBeenCalledTimes(2)
    expect(r.method).toBe('basic')
    expect(r.notice).toMatch(/^AI scoring failed \(.+\) — showing basic scoring$/)
  })

  it('HTTP 429 → retried once then basic with notice containing "rate limit"', async () => {
    const f = mockFetch(json({ error: { message: 'quota' } }, 429))
    const q = summarizeWrittenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, gemini)
    expect(f).toHaveBeenCalledTimes(2)
    expect(r.method).toBe('basic')
    expect(r.notice).toContain('rate limit')
  })

  it('a first failure is retried and the second answer is used', async () => {
    const q = summarizeWrittenText[0]
    const f = mockFetch(json({}, 500), geminiBody(aiJson({ content: 4, form: 1, grammar: 2, vocabulary: 2 })))
    const r = await scoreAttempt(q, q.modelAnswer, gemini)
    expect(f).toHaveBeenCalledTimes(2)
    expect(r).toMatchObject({ method: 'ai', total: 9, max: 9, feedback: 'Well done overall.' })
  })

  it('HTTP 401 → notice says to check the API key in Settings', async () => {
    mockFetch(json({}, 401))
    const q = summarizeWrittenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, groq)
    expect(r.notice).toContain('check your API key in Settings')
  })

  it('ollama network TypeError → notice mentions OLLAMA_ORIGINS', async () => {
    const f = mockFetch(new TypeError('Failed to fetch'))
    const q = summarizeWrittenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, ollama)
    expect(String(f.mock.calls[0][0])).toBe('http://localhost:11434/api/chat')
    const body = JSON.parse(String(f.mock.calls[0][1]?.body))
    expect(body).toMatchObject({ format: 'json', stream: false })
    expect(r.method).toBe('basic')
    expect(r.notice).toContain('OLLAMA_ORIGINS')
  })

  it('ollama scoreText posts to the local server and parses the answer', async () => {
    const f = mockFetch(ollamaBody(aiJson({ content: 2, form: 1 })))
    const r = await getProvider({ ...ollama, ollamaUrl: 'http://127.0.0.1:11434/', ollamaModel: 'qwen3:8b' }).scoreText(req)
    expect(String(f.mock.calls[0][0])).toBe('http://127.0.0.1:11434/api/chat')
    expect(JSON.parse(String(f.mock.calls[0][1]?.body)).model).toBe('qwen3:8b')
    expect(r.criteria.map((c) => c.score)).toEqual([2, 1])
  })

  it('scores are clamped/rejected when > max', () => {
    expect(() => parseAiScoreResult(aiJson({ content: 5, form: 1 }), req.criteria)).toThrow(/out of range/)
    expect(() => parseAiScoreResult(aiJson({ content: -1, form: 1 }), req.criteria)).toThrow(/out of range/)
    expect(() => parseAiScoreResult(aiJson({ content: 2 }), req.criteria)).toThrow(/missing/)
    expect(parseAiScoreResult(aiJson({ content: 2.4, form: 1 }), req.criteria).criteria[0].score).toBe(2)
  })

  it('an out-of-range AI score falls back to basic scoring', async () => {
    mockFetch(geminiBody(aiJson({ content: 9, form: 1, grammar: 2, vocabulary: 2 })))
    const q = summarizeWrittenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, gemini)
    expect(r.method).toBe('basic')
    expect(r.notice).toMatch(/AI scoring failed/)
  })

  it('groq transcribe then scoreText', async () => {
    const q = readAloud[0]
    const f = mockFetch(
      json({ text: q.text }),
      groqBody(aiJson({ content: 5, fluency: 4, pronunciation: 4 })),
    )
    const r = await scoreAttempt(
      q,
      { transcript: 'browser heard little', durationSec: 20, speechRecognitionAvailable: true },
      groq,
      { audio: new Blob(['abc'], { type: 'audio/webm' }) },
    )
    expect(String(f.mock.calls[0][0])).toBe('https://api.groq.com/openai/v1/audio/transcriptions')
    const form = f.mock.calls[0][1]?.body as FormData
    expect(form.get('model')).toBe('whisper-large-v3-turbo')
    expect(new Headers(f.mock.calls[0][1]?.headers).get('authorization')).toBe(`Bearer ${KEY}`)
    expect(String(f.mock.calls[1][0])).toBe('https://api.groq.com/openai/v1/chat/completions')
    const chat = JSON.parse(String(f.mock.calls[1][1]?.body))
    expect(chat.response_format).toEqual({ type: 'json_object' })
    expect(JSON.stringify(chat.messages)).toContain(q.text)
    expect(r).toMatchObject({ method: 'ai', total: 13, max: 15, transcript: q.text })
  })

  it('ASQ re-runs the basic match on the Whisper transcript', async () => {
    const q = answerShortQuestion[0]
    const f = mockFetch(json({ text: `It is ${q.acceptedAnswers[0]}.` }))
    const r = await scoreAttempt(
      q,
      { transcript: 'mumble', durationSec: 2, speechRecognitionAvailable: true },
      groq,
      { audio: new Blob(['abc'], { type: 'audio/webm' }) },
    )
    expect(f).toHaveBeenCalledTimes(1)
    expect(r.total).toBe(1)
  })

  it('gemini scores speaking from the audio', async () => {
    const q = readAloud[0]
    const f = mockFetch(geminiBody(aiJson({ content: 5, fluency: 5, pronunciation: 3 })))
    const r = await scoreAttempt(
      q,
      { transcript: q.text, durationSec: 20, speechRecognitionAvailable: true },
      gemini,
      { audio: new Blob(['abc'], { type: 'audio/webm' }) },
    )
    expect(f).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(JSON.parse(String(f.mock.calls[0][1]?.body)).contents[0].parts)).toContain('inline_data')
    expect(r).toMatchObject({ method: 'ai', total: 13 })
  })

  it('overrides the AI form score locally and applies the essay gate', async () => {
    const q = writeEssay[0]
    mockFetch(geminiBody(aiJson({ ...weScores, form: 2 })))
    const ok = await scoreAttempt(q, essay, gemini)
    expect(ok.method).toBe('ai')
    expect(ok.criteria.find((c) => c.key === 'form')?.score).toBe(2)
    expect(ok.total).toBe(23)

    // 50 words: form is 0 whatever the AI says, so every criterion is 0.
    mockFetch(geminiBody(aiJson({ ...weScores, form: 2 })))
    const short = await scoreAttempt(q, `${'word '.repeat(49)}end.`, gemini)
    expect(short.method).toBe('ai')
    expect(short.total).toBe(0)
    expect(short.criteria.find((c) => c.key === 'form')?.score).toBe(0)
  })

  it('aborts after 60 s and falls back to basic', async () => {
    vi.useFakeTimers()
    // A fetch that hangs until its abort signal fires.
    const hanging = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        }),
    )
    vi.stubGlobal('fetch', hanging)
    const q = summarizeWrittenText[0]
    const p = scoreAttempt(q, q.modelAnswer, gemini)
    await vi.advanceTimersByTimeAsync(AI_TIMEOUT_MS * 2 + 10_000)
    const r = await p
    expect(AI_TIMEOUT_MS).toBe(60_000)
    expect(hanging).toHaveBeenCalledTimes(2)
    expect(r.method).toBe('basic')
    expect(r.notice).toContain('timed out')
  })

  it('key never appears in thrown error messages', async () => {
    const failures = [
      () => json({ error: { message: `bad key ${KEY}` } }, 401),
      () => json({ error: { message: `echo ${KEY}` } }, 500),
      () => new Response(`garbage ${KEY}`, { status: 200 }),
      () => {
        throw new TypeError(`network ${KEY}`)
      },
    ]
    for (const settings of [gemini, groq]) {
      const p = getProvider(settings)
      for (const fail of failures) {
        vi.stubGlobal('fetch', vi.fn(async () => fail()))
        const calls: (() => Promise<unknown>)[] = [() => p.scoreText(req), () => p.test()]
        if (p.transcribe) calls.push(() => p.transcribe!(new Blob(['a'], { type: 'audio/webm' })))
        for (const call of calls) {
          const err = await Promise.resolve()
            .then(call)
            .then(() => null, (e: unknown) => e)
          expect(err).toBeInstanceOf(Error)
          expect(String((err as Error).message)).not.toContain(KEY)
          expect(String((err as Error).stack ?? '')).not.toContain(KEY)
        }
        const q = summarizeWrittenText[0]
        const r = await scoreAttempt(q, q.modelAnswer, settings)
        expect(JSON.stringify(r)).not.toContain(KEY)
      }
    }
  })

  it('provider none has no AI and scoreAttempt never calls fetch', async () => {
    const f = mockFetch(json({}))
    const q = summarizeWrittenText[0]
    const r = await scoreAttempt(q, q.modelAnswer, { provider: 'none', ollamaUrl: 'http://localhost:11434' })
    expect(r.method).toBe('basic')
    expect(f).not.toHaveBeenCalled()
  })
})
