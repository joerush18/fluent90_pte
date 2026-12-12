/**
 * Short WebAudio tone signalling that recording is about to begin. Returns a
 * promise that resolves when the tone has finished, or undefined (no-op) if
 * WebAudio is unsupported.
 */
export function playBeep(freq = 880, ms = 200): Promise<void> | undefined {
  const Ctx = typeof window !== 'undefined'
    ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
    : undefined
  if (!Ctx) return undefined
  try {
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = freq
    gain.gain.value = 0.15
    osc.connect(gain).connect(ctx.destination)
    osc.onended = () => { void ctx.close().catch(() => {}) }
    osc.start()
    osc.stop(ctx.currentTime + ms / 1000)
    // Resolve slightly after the tone so its tail is not picked up by the mic.
    return new Promise((resolve) => setTimeout(resolve, ms + 50))
  } catch {
    return undefined
  }
}
