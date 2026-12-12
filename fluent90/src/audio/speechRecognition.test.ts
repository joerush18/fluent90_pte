import { startRecognition } from './speechRecognition'

type Alt = { transcript: string; confidence: number }
type Res = { isFinal: boolean; 0: Alt; length: number }

class FakeRec {
  static instances: FakeRec[] = []
  continuous = false
  interimResults = false
  lang = ''
  onresult: ((e: { resultIndex: number; results: Res[] }) => void) | null = null
  onerror: ((e: { error: string }) => void) | null = null
  onend: (() => void) | null = null
  starts = 0
  stopped = false
  aborted = false
  constructor() {
    FakeRec.instances.push(this)
  }
  start() {
    this.starts++
  }
  stop() {
    this.stopped = true
    setTimeout(() => this.onend?.(), 0)
  }
  abort() {
    this.aborted = true
  }
  emit(results: [string, number, boolean][]) {
    this.onresult?.({
      resultIndex: 0,
      results: results.map(([transcript, confidence, isFinal]) => ({ isFinal, 0: { transcript, confidence }, length: 1 })),
    })
  }
}

beforeEach(() => {
  FakeRec.instances = []
  vi.stubGlobal('SpeechRecognition', FakeRec)
})
afterEach(() => vi.unstubAllGlobals())

describe('startRecognition', () => {
  it('returns null when the API is missing', () => {
    vi.stubGlobal('SpeechRecognition', undefined)
    expect(startRecognition(() => {})).toBeNull()
  })

  it('collects final transcripts and confidences across Chrome restarts', async () => {
    const onText = vi.fn()
    const r = startRecognition(onText)!
    const rec = FakeRec.instances[0]
    rec.emit([['hello there', 0.9, true], [' general', 0.4, false]])
    expect(onText).toHaveBeenLastCalledWith('hello there general')
    // Chrome ends the session; we restart and the results list starts again from zero.
    rec.onend?.()
    expect(rec.starts).toBe(2)
    rec.emit([['how are you', 0.8, true]])
    expect(onText).toHaveBeenLastCalledWith('hello there how are you')
    const out = await r.finish()
    expect(out).toEqual({ transcript: 'hello there how are you', confidences: [0.9, 0.8], failed: false })
  })

  it('finish() keeps results that arrive after stop()', async () => {
    const r = startRecognition(() => {})!
    const rec = FakeRec.instances[0]
    const p = r.finish()
    expect(rec.stopped).toBe(true)
    rec.emit([['late words', 0.7, true]])
    await expect(p).resolves.toMatchObject({ transcript: 'late words', confidences: [0.7] })
  })

  it.each(['not-allowed', 'audio-capture', 'network', 'service-not-allowed', 'language-not-supported'])('does not restart after fatal error %s', async (error) => {
    const r = startRecognition(() => {})!
    const rec = FakeRec.instances[0]
    rec.onerror?.({ error })
    rec.onend?.()
    expect(rec.starts).toBe(1)
    await expect(r.finish()).resolves.toMatchObject({ failed: true })
  })

  it('restarts after a non-fatal error such as no-speech', () => {
    startRecognition(() => {})
    const rec = FakeRec.instances[0]
    rec.onerror?.({ error: 'no-speech' })
    rec.onend?.()
    expect(rec.starts).toBe(2)
  })

  it('abort() stops without restarting', () => {
    const r = startRecognition(() => {})!
    const rec = FakeRec.instances[0]
    r.abort()
    expect(rec.aborted).toBe(true)
    rec.onend?.()
    expect(rec.starts).toBe(1)
  })
})
