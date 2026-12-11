/** Short WebAudio tone signalling that recording has begun. Silent no-op if unsupported. */
export function playBeep(freq = 880, ms = 200): void {
  const Ctx = typeof window !== 'undefined'
    ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
    : undefined
  if (!Ctx) return
  try {
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = freq
    gain.gain.value = 0.15
    osc.connect(gain).connect(ctx.destination)
    osc.onended = () => { void ctx.close() }
    osc.start()
    osc.stop(ctx.currentTime + ms / 1000)
  } catch {
    /* ignore */
  }
}
