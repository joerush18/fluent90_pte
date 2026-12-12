/* Minimal typings: the Web Speech recognition API is not in lib.dom. */
interface RecognitionResultLike { isFinal: boolean; 0: { transcript: string; confidence?: number } }
interface RecognitionEventLike { resultIndex: number; results: ArrayLike<RecognitionResultLike> }
interface RecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((e: RecognitionEventLike) => void) | null
  onerror: ((e: { error?: string }) => void) | null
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

/** Errors after which restarting is pointless (blocked, no mic, offline). */
const FATAL = new Set(['not-allowed', 'audio-capture', 'network', 'service-not-allowed', 'language-not-supported'])

/** How long finish() waits for the last results after stop(). */
const FINISH_TIMEOUT_MS = 2000

export interface RecognitionOutcome {
  /** Final results only, joined. */
  transcript: string
  /** One confidence (0..1) per final result that reported one. */
  confidences: number[]
  /** A fatal error ended recognition early. */
  failed: boolean
}

export interface Recognizer {
  /** Stops listening and resolves with the final results, including any that arrive after the stop. */
  finish(): Promise<RecognitionOutcome>
  /** Stops at once and discards pending results (e.g. on unmount). */
  abort(): void
}

type Final = { transcript: string; confidence?: number }

const join = (parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(' ')

/**
 * Starts live recognition; calls onText with the full transcript so far (finals
 * plus the current interim guess). Returns null if unsupported.
 */
export function startRecognition(onText: (text: string) => void): Recognizer | null {
  const Ctor = ctor()
  if (!Ctor) return null
  let rec: RecognitionLike
  try {
    rec = new Ctor()
  } catch {
    return null
  }
  // Chrome restarts its result list with each session, so finals from earlier sessions are kept here.
  const done: Final[] = []
  let session: Final[] = []
  let stopping = false
  let ended = false
  let failed = false
  let settle: (() => void) | null = null
  let finishing: Promise<RecognitionOutcome> | null = null

  const outcome = (): RecognitionOutcome => {
    const finals = [...done, ...session]
    return {
      transcript: join(finals.map((f) => f.transcript)),
      confidences: finals.map((f) => f.confidence).filter((c): c is number => typeof c === 'number' && c > 0),
      failed,
    }
  }

  rec.continuous = true
  rec.interimResults = true
  rec.lang = 'en-US'
  rec.onresult = (e) => {
    const finals: Final[] = []
    const interim: string[] = []
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i]
      if (r.isFinal) finals.push({ transcript: r[0].transcript, confidence: r[0].confidence })
      else interim.push(r[0].transcript)
    }
    session = finals
    onText(join([...done, ...finals].map((f) => f.transcript).concat(interim)))
  }
  rec.onerror = (e) => {
    if (e?.error && FATAL.has(e.error)) failed = true
  }
  rec.onend = () => {
    done.push(...session)
    session = []
    // Chrome ends continuous sessions on its own; restart until told to stop or a fatal error.
    if (!stopping && !failed) {
      try {
        rec.start()
        return
      } catch {
        /* fall through: treat as ended */
      }
    }
    ended = true
    settle?.()
  }
  try {
    rec.start()
  } catch {
    return null
  }

  return {
    finish() {
      if (finishing) return finishing
      stopping = true
      finishing = new Promise<RecognitionOutcome>((resolve) => {
        const timer = setTimeout(() => settle?.(), FINISH_TIMEOUT_MS)
        settle = () => {
          clearTimeout(timer)
          settle = null
          rec.onresult = null
          rec.onend = null
          rec.onerror = null
          resolve(outcome())
        }
        if (ended) return settle()
        try {
          rec.stop()
        } catch {
          settle()
        }
      })
      return finishing
    },
    abort() {
      stopping = true
      rec.onresult = null
      rec.onend = null
      rec.onerror = null
      settle?.()
      try {
        rec.abort()
      } catch {
        /* ignore */
      }
    },
  }
}
