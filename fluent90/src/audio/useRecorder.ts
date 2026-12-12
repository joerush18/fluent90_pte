import { useCallback, useEffect, useRef, useState } from 'react'
import { playBeep } from './beep'
import { createSpeechTracker, detectSilence } from './silence'
import { startRecognition, type Recognizer } from './speechRecognition'

export type RecorderState = 'idle' | 'recording' | 'stopped' | 'error'
export type RecorderError = 'no-mic' | 'denied' | 'unsupported' | 'busy'

const SAMPLE_MS = 100
const SILENCE_THRESHOLD = 0.02

/** Everything one recording produced, available once state is 'stopped'. */
export interface RecordingTake {
  blob: Blob
  /** Final recognition results, joined ('' if none or unsupported). */
  transcript: string
  confidences: number[]
  /** Recognition ran and did not fail fatally. */
  recognitionAvailable: boolean
  /** Wall-clock length of the recording. */
  recordedSec: number
  /** From the level meter: first to last voiced sample, and long pauses; null if no meter. */
  speechSec: number | null
  pauses: number | null
}

export interface RecorderApi {
  state: RecorderState
  error?: RecorderError
  start(): Promise<void>
  stop(): void
  blob?: Blob
  take?: RecordingTake
  /** A stop has been requested and the take (recognition results) is still being collected. */
  stopping: boolean
  liveTranscript: string
  level: number
}

function mapError(e: unknown): RecorderError {
  const name = (e as { name?: string } | null)?.name
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'no-mic'
  if (name === 'NotReadableError' || name === 'AbortError') return 'busy'
  return 'unsupported'
}

export function useRecorder(opts: { maxSec: number; stopOnSilenceSec?: number; beep?: boolean }): RecorderApi {
  const [state, setState] = useState<RecorderState>('idle')
  const [error, setError] = useState<RecorderError>()
  const [take, setTake] = useState<RecordingTake>()
  const [liveTranscript, setLiveTranscript] = useState('')
  const [level, setLevel] = useState(0)
  const [stopping, setStopping] = useState(false)

  const optsRef = useRef(opts)
  optsRef.current = opts
  const mounted = useRef(true)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const cleanupRef = useRef<() => void>(() => {})
  const startToken = useRef(0)
  /** True from the first stop() until the take is ready: later stops must not abort recognition's final flush. */
  const pendingTake = useRef(false)

  const stop = useCallback(() => {
    if (pendingTake.current) return
    const r = recorderRef.current
    if (r && r.state !== 'inactive') {
      pendingTake.current = true
      if (mounted.current) setStopping(true)
      r.stop() // onstop releases resources and collects the take
    } else if (!r) {
      cleanupRef.current() // nothing was recording: just make sure nothing is left open
    }
  }, [])

  const start = useCallback(async () => {
    const fail = (e: RecorderError) => {
      setError(e)
      setState('error')
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      return fail('unsupported')
    }
    cleanupRef.current()
    pendingTake.current = false
    setStopping(false)
    const token = ++startToken.current
    const current = () => mounted.current && token === startToken.current
    // The beep plays before the mic opens, so it is neither recorded nor mistaken for speech.
    const beeping = optsRef.current.beep !== false ? playBeep() : undefined
    if (beeping) {
      await beeping
      if (!current()) return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (e) {
      if (current()) fail(mapError(e))
      return
    }
    if (!current()) {
      // unmounted or superseded by a newer start(): release this stream and bail
      stream.getTracks().forEach((t) => t.stop())
      return
    }

    let ctx: AudioContext | null = null
    let meterId: ReturnType<typeof setInterval> | undefined
    let maxId: ReturnType<typeof setTimeout> | undefined
    let recognizer: Recognizer | null = null
    let released = false

    /** Frees the mic, meter and timers. Recognition is aborted unless it is being finished gracefully. */
    const release = (abortRecognition = true) => {
      if (released) return
      released = true
      if (meterId) clearInterval(meterId)
      if (maxId) clearTimeout(maxId)
      if (abortRecognition) recognizer?.abort()
      stream.getTracks().forEach((t) => t.stop())
      void ctx?.close().catch(() => {})
      recorderRef.current = null
      if (mounted.current) setLevel(0)
    }
    cleanupRef.current = () => {
      release(true)
      // Also covers a graceful finish still waiting for recognition results when the view goes away.
      recognizer?.abort()
    }

    const chunks: BlobPart[] = []
    let recorder: MediaRecorder
    try {
      recorder = new MediaRecorder(stream)
    } catch {
      release()
      return fail('unsupported')
    }
    recorderRef.current = recorder
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data)
    }

    const tracker = createSpeechTracker(SAMPLE_MS, SILENCE_THRESHOLD)
    let metered = false
    let startedAt = 0

    recorder.onstop = () => {
      const type = recorder.mimeType || 'audio/webm'
      const recordedSec = (Date.now() - startedAt) / 1000
      const finishing = recognizer ? recognizer.finish() : Promise.resolve(null)
      release(false)
      void finishing.then((rec) => {
        if (!current()) return
        pendingTake.current = false
        setStopping(false)
        setTake({
          blob: new Blob(chunks, { type }),
          transcript: rec?.transcript ?? '',
          confidences: rec?.confidences ?? [],
          recognitionAvailable: rec != null && !(rec.failed && !rec.transcript),
          recordedSec,
          speechSec: metered ? tracker.speechSec : null,
          pauses: metered ? tracker.pauses : null,
        })
        setState('stopped')
      })
    }

    // Level metering (optional: skipped if AudioContext is unavailable).
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Ctx) {
      try {
        ctx = new Ctx()
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 1024
        ctx.createMediaStreamSource(stream).connect(analyser)
        const buf = new Float32Array(analyser.fftSize)
        const levels: number[] = []
        metered = true
        let silenceStopped = false
        meterId = setInterval(() => {
          analyser.getFloatTimeDomainData(buf)
          let sum = 0
          for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
          const rms = Math.min(1, Math.sqrt(sum / buf.length))
          levels.push(rms)
          if (levels.length > 600) levels.shift()
          tracker.push(rms)
          if (mounted.current) setLevel(rms)
          const silenceSec = optsRef.current.stopOnSilenceSec
          if (!silenceStopped && silenceSec && tracker.heardSpeech && detectSilence(levels, SAMPLE_MS, SILENCE_THRESHOLD, silenceSec)) {
            silenceStopped = true
            if (meterId) clearInterval(meterId)
            stop()
          }
        }, SAMPLE_MS)
      } catch {
        metered = false /* metering is best-effort */
      }
    }

    setLiveTranscript('')
    setTake(undefined)
    setError(undefined)
    recognizer = startRecognition((t) => {
      if (mounted.current) setLiveTranscript(t)
    })
    startedAt = Date.now()
    recorder.start()
    setState('recording')
    maxId = setTimeout(stop, optsRef.current.maxSec * 1000)
  }, [stop])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      startToken.current++
      const r = recorderRef.current
      if (r) r.onstop = null
      cleanupRef.current()
      if (r && r.state !== 'inactive') {
        try { r.stop() } catch { /* ignore */ }
      }
    }
  }, [])

  return { state, error, start, stop, blob: take?.blob, take, stopping, liveTranscript, level }
}
