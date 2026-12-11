import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { speak, speakDialogue } from './tts'

type U = { text: string; onend?: () => void; onerror?: () => void; voice?: unknown; lang?: string; rate?: number }
let spoken: U[]

beforeEach(() => {
  spoken = []
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(t: string) { this.text = t } })
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [], speak: (u: U) => spoken.push(u), cancel: () => {} },
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  // @ts-expect-error cleanup
  delete window.speechSynthesis
})

const flush = () => new Promise<void>((r) => setTimeout(r, 0))

describe('tts', () => {
  it('aborting mid-dialogue means no further speak calls', async () => {
    const ctl = new AbortController()
    const p = speakDialogue([{ speaker: 1, text: 'One.' }, { speaker: 2, text: 'Two.' }, { speaker: 1, text: 'Three.' }], ctl.signal)
    await flush()
    expect(spoken).toHaveLength(1)
    ctl.abort()
    spoken[0].onend?.()
    await p
    expect(spoken).toHaveLength(1)
  })

  it('watchdog resolves speak when onend never fires', async () => {
    vi.useFakeTimers()
    let done = false
    void speak('Hello there.').then(() => { done = true })
    await vi.advanceTimersByTimeAsync(4000)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1500)
    expect(done).toBe(true)
  })

  it('chunks long text into sentences', async () => {
    const p = speak('First one. Second one! Third one?')
    for (let i = 0; i < 3; i++) {
      await flush()
      spoken[i].onend?.()
    }
    await p
    expect(spoken.map((u) => u.text)).toEqual(['First one.', 'Second one!', 'Third one?'])
  })
})
