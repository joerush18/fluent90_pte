import { describe, it, expect } from 'vitest'
import { detectSilence } from './silence'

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
