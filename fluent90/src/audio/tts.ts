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

/** Speaks text; resolves when the utterance ends or errors (never rejects). */
export function speak(text: string, opts: { voiceIndex?: number; rate?: number } = {}): Promise<void> {
  const s = synth()
  if (!s) return Promise.resolve()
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
    u.onend = () => resolve()
    u.onerror = () => resolve()
    s.speak(u)
  })
}

/** Speaks turns sequentially; each distinct speaker number gets its own voice, round-robin. */
export async function speakDialogue(turns: { speaker: number; text: string }[]): Promise<void> {
  const order: number[] = []
  for (const t of turns) if (!order.includes(t.speaker)) order.push(t.speaker)
  for (const t of turns) {
    await speak(t.text, { voiceIndex: order.indexOf(t.speaker) })
  }
}

export function cancelSpeech(): void {
  synth()?.cancel()
}
