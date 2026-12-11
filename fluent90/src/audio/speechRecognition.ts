/* Minimal typings: the Web Speech recognition API is not in lib.dom. */
interface RecognitionResultLike { isFinal: boolean; 0: { transcript: string } }
interface RecognitionEventLike { resultIndex: number; results: ArrayLike<RecognitionResultLike> }
interface RecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((e: RecognitionEventLike) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionCtor = new () => RecognitionLike

function ctor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function isSpeechRecognitionSupported(): boolean {
  return ctor() !== null
}

export interface Recognizer { stop(): void }

/** Starts live recognition; calls onText with the full transcript so far. Returns null if unsupported. */
export function startRecognition(onText: (text: string) => void): Recognizer | null {
  const Ctor = ctor()
  if (!Ctor) return null
  let rec: RecognitionLike
  try {
    rec = new Ctor()
  } catch {
    return null
  }
  let stopped = false
  rec.continuous = true
  rec.interimResults = true
  rec.lang = 'en-US'
  rec.onresult = (e) => {
    let text = ''
    for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript
    onText(text.trim())
  }
  rec.onerror = () => {}
  // Chrome ends continuous sessions on its own; restart until we are told to stop.
  rec.onend = () => {
    if (stopped) return
    try { rec.start() } catch { /* already started */ }
  }
  try {
    rec.start()
  } catch {
    return null
  }
  return {
    stop() {
      stopped = true
      rec.onresult = null
      rec.onend = null
      try { rec.stop() } catch { /* ignore */ }
    },
  }
}
