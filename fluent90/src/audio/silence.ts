/** True when the trailing run of levels below `threshold` lasts at least `silenceSec`. */
export function detectSilence(levels: number[], sampleMs: number, threshold: number, silenceSec: number): boolean {
  const needed = Math.max(1, Math.ceil((silenceSec * 1000) / sampleMs))
  if (levels.length < needed) return false
  for (let i = levels.length - needed; i < levels.length; i++) {
    if (levels[i] >= threshold) return false
  }
  return true
}
