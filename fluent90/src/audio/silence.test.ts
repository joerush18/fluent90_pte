import { describe, it, expect } from 'vitest'
import { createSpeechTracker, detectSilence } from './silence'

describe('detectSilence', () => {
  it('true after 3s of low levels, false if a spike occurs within the last 3s', () => {
    const quiet = Array(30).fill(0.001) // 30 * 100ms = 3s
    expect(detectSilence(quiet, 100, 0.02, 3)).toBe(true)
    expect(detectSilence([0.5, ...quiet], 100, 0.02, 3)).toBe(true)
    expect(detectSilence([...quiet.slice(0, 10), 0.3, ...quiet.slice(0, 29)], 100, 0.02, 3)).toBe(false)
    expect(detectSilence(quiet.slice(0, 29), 100, 0.02, 3)).toBe(false)
    expect(detectSilence([], 100, 0.02, 3)).toBe(false)
  })
})

describe('createSpeechTracker', () => {
  const T = 0.02
  const loud = (n: number) => Array(n).fill(0.3)
  const quiet = (n: number) => Array(n).fill(0.001)
  const feed = (levels: number[]) => {
    const t = createSpeechTracker(100, T)
    for (const l of levels) t.push(l)
    return t
  }

  it('a short blip (the beep) is not speech; three voiced samples in a row are', () => {
    expect(feed([...quiet(3), ...loud(2), ...quiet(5)]).heardSpeech).toBe(false)
    expect(feed([...quiet(3), ...loud(3)]).heardSpeech).toBe(true)
  })

  it('measures the span from first to last voiced sample', () => {
    const t = feed([...quiet(10), ...loud(20), ...quiet(5), ...loud(10), ...quiet(30)])
    expect(t.speechSec).toBeCloseTo(3.5, 5)
  })

  it('counts silent gaps of at least 1 s between voiced stretches', () => {
    const t = feed([...loud(10), ...quiet(12), ...loud(10), ...quiet(5), ...loud(10), ...quiet(15), ...loud(5), ...quiet(40)])
    // gaps: 1.2 s (pause), 0.5 s (not), 1.5 s (pause); trailing silence is not a pause.
    expect(t.pauses).toBe(2)
  })

  it('a blip inside a gap does not split it', () => {
    const t = feed([...loud(10), ...quiet(6), ...loud(1), ...quiet(6), ...loud(10)])
    expect(t.pauses).toBe(1)
  })

  it('silence with no speech: nothing heard, zero span', () => {
    const t = feed(quiet(50))
    expect(t).toMatchObject({ heardSpeech: false, speechSec: 0, pauses: 0 })
  })
})
