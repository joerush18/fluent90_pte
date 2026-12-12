/** True when the trailing run of levels below `threshold` lasts at least `silenceSec`. */
export function detectSilence(levels: number[], sampleMs: number, threshold: number, silenceSec: number): boolean {
  const needed = Math.max(1, Math.ceil((silenceSec * 1000) / sampleMs))
  if (levels.length < needed) return false
  for (let i = levels.length - needed; i < levels.length; i++) {
    if (levels[i] >= threshold) return false
  }
  return true
}

export interface SpeechTracker {
  /** Feed one level sample. */
  push(level: number): void
  /** True once `minVoiced` loud samples have come in a row (a short beep or click does not count). */
  readonly heardSpeech: boolean
  /** Seconds from the first to the last voiced sample. */
  readonly speechSec: number
  /** Silent gaps of at least `pauseSec` between voiced stretches. */
  readonly pauses: number
}

/**
 * Follows the mic level to find when speech starts and ends and how many long
 * pauses it contains. Web Speech gives no timestamps, so this is the pause input
 * for fluency scoring.
 */
export function createSpeechTracker(sampleMs: number, threshold: number, minVoiced = 3, pauseSec = 1): SpeechTracker {
  const pauseSamples = Math.ceil((pauseSec * 1000) / sampleMs)
  let i = -1
  let streak = 0
  let first = -1
  let last = -1
  let pauses = 0
  return {
    push(level: number) {
      i++
      if (level < threshold) {
        streak = 0
        return
      }
      streak++
      if (streak < minVoiced) return
      if (streak === minVoiced) {
        const start = i - minVoiced + 1
        if (first < 0) first = start
        else if (start - last - 1 >= pauseSamples) pauses++
      }
      last = i
    },
    get heardSpeech() {
      return first >= 0
    },
    get speechSec() {
      return first < 0 ? 0 : ((last - first + 1) * sampleMs) / 1000
    },
    get pauses() {
      return pauses
    },
  }
}
