import { useCallback, useEffect, useRef, useState } from 'react'
import { detectSilence } from './silence'
import { startRecognition, type Recognizer } from './speechRecognition'

export type RecorderState = 'idle' | 'recording' | 'stopped' | 'error'
export type RecorderError = 'no-mic' | 'denied' | 'unsupported'

const SAMPLE_MS = 100
const SILENCE_THRESHOLD = 0.02

export interface RecorderApi {
  state: RecorderState
  error?: RecorderError
  start(): Promise<void>
  stop(): void
  blob?: Blob
  liveTranscript: string
  level: number
}

function mapError(e: unknown): RecorderError {
  const name = (e as { name?: string } | null)?.name
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'no-mic'
  return 'unsupported'
}

export function useRecorder(opts: { maxSec: number; stopOnSilenceSec?: number }): RecorderApi {
  const [state, setState] = useState<RecorderState>('idle')
  const [error, setError] = useState<RecorderError>()
  const [blob, setBlob] = useState<Blob>()
  const [liveTranscript, setLiveTranscript] = useState('')
  const [level, setLevel] = useState(0)

  const optsRef = useRef(opts)
  optsRef.current = opts
  const mounted = useRef(true)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const cleanupRef = useRef<() => void>(() => {})
  const startToken = useRef(0)

  const stop = useCallback(() => {
    const r = recorderRef.current
    if (r && r.state !== 'inactive') r.stop() // onstop releases resources
    else cleanupRef.current()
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
    const token = ++startToken.current
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (e) {
      return fail(mapError(e))
    }
    if (!mounted.current || token !== startToken.current) {
      // unmounted or superseded by a newer start(): release this stream and bail
      stream.getTracks().forEach((t) => t.stop())
      return
    }

    let ctx: AudioContext | null = null
    let meterId: ReturnType<typeof setInterval> | undefined
    let maxId: ReturnType<typeof setTimeout> | undefined
    let recognizer: Recognizer | null = null
    let released = false

    const release = () => {
      if (released) return
      released = true
      if (meterId) clearInterval(meterId)
      if (maxId) clearTimeout(maxId)
      recognizer?.stop()
      stream.getTracks().forEach((t) => t.stop())
      void ctx?.close().catch(() => {})
      recorderRef.current = null
      if (mounted.current) setLevel(0)
    }
    cleanupRef.current = release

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
    recorder.onstop = () => {
      const type = recorder.mimeType || 'audio/webm'
      release()
      if (mounted.current) {
        setBlob(new Blob(chunks, { type }))
        setState('stopped')
      }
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
        let heardSpeech = false
        meterId = setInterval(() => {
          analyser.getFloatTimeDomainData(buf)
          let sum = 0
          for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
          const rms = Math.min(1, Math.sqrt(sum / buf.length))
          levels.push(rms)
          if (levels.length > 600) levels.shift()
          if (mounted.current) setLevel(rms)
          if (rms >= SILENCE_THRESHOLD) heardSpeech = true
          const silenceSec = optsRef.current.stopOnSilenceSec
          if (silenceSec && heardSpeech && detectSilence(levels, SAMPLE_MS, SILENCE_THRESHOLD, silenceSec)) stop()
        }, SAMPLE_MS)
      } catch {
        /* metering is best-effort */
      }
    }

    setLiveTranscript('')
    setBlob(undefined)
    setError(undefined)
    recognizer = startRecognition((t) => {
      if (mounted.current) setLiveTranscript(t)
    })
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

  return { state, error, start, stop, blob, liveTranscript, level }
}
