function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
    ? window.speechSynthesis
    : null
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  const s = synth()
  if (!s) return []
  return s.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('en'))
}

function chunkText(text: string): string[] {
  const parts = text.match(/[^.!?]+[.!?]*\s*/g)?.map((p) => p.trim()).filter(Boolean)
  return parts && parts.length > 0 ? parts : [text]
}

function watchdogMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(5000, (words / 2.5) * 2 * 1000)
}

function speakChunk(s: SpeechSynthesis, text: string, opts: { voiceIndex?: number; rate?: number }): Promise<void> {
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    const voices = getEnglishVoices()
    if (voices.length > 0) {
      u.voice = voices[(opts.voiceIndex ?? 0) % voices.length]
      u.lang = u.voice.lang
    } else {
      u.lang = 'en-US'
    }
    if (opts.rate) u.rate = opts.rate
    // Chrome can drop onend on long utterances; never leave the caller hanging.
    const timer = setTimeout(done, watchdogMs(text))
    function done() {
      clearTimeout(timer)
      resolve()
    }
    u.onend = done
    u.onerror = done
    s.speak(u)
  })
}

/**
 * Speaks text sentence by sentence; resolves when done, on error, on watchdog timeout,
 * or when `signal` aborts (never rejects).
 */
export async function speak(
  text: string,
  opts: { voiceIndex?: number; rate?: number; signal?: AbortSignal } = {},
): Promise<void> {
  const s = synth()
  if (!s) return
  for (const chunk of chunkText(text)) {
    if (opts.signal?.aborted) return
    await speakChunk(s, chunk, opts)
  }
}

/** Speaks turns sequentially; each distinct speaker number gets its own voice, round-robin. */
export async function speakDialogue(turns: { speaker: number; text: string }[], signal?: AbortSignal): Promise<void> {
  const order: number[] = []
  for (const t of turns) if (!order.includes(t.speaker)) order.push(t.speaker)
  for (const t of turns) {
    if (signal?.aborted) return
    await speak(t.text, { voiceIndex: order.indexOf(t.speaker), signal })
  }
}

export function cancelSpeech(): void {
  synth()?.cancel()
}
