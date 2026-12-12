import { useCallback, useEffect, useRef, useState } from 'react'
import { geminiClips } from '../../audio/geminiTts'
import { cancelSpeech, speak, speakDialogue } from '../../audio/tts'
import { loadSettings } from '../../storage/settings'

/** Plays sound files one after another; resolves when the last ends, fails or `signal` aborts. */
function playBlobs(blobs: Blob[], signal: AbortSignal): Promise<void> {
  return blobs.reduce<Promise<void>>(
    (prev, blob) =>
      prev.then(
        () =>
          new Promise<void>((resolve) => {
            if (signal.aborted) return resolve()
            const url = URL.createObjectURL(blob)
            const a = new Audio(url)
            const stop = () => {
              a.pause()
              done()
            }
            function done() {
              signal.removeEventListener('abort', stop)
              URL.revokeObjectURL(url)
              resolve()
            }
            a.onended = done
            a.onerror = done
            signal.addEventListener('abort', stop)
            a.play().catch(done)
          }),
      ),
    Promise.resolve(),
  )
}

export interface AudioPlayerBoxProps {
  /** Audio file URL; if absent, `text` or `turns` is spoken with speech synthesis. */
  src?: string
  text?: string
  turns?: { speaker: number; text: string }[]
  replayAllowed: boolean
  onEnded: () => void
}

/** Browsers refuse to start audio or speech before the page has had a click (Chrome: "not-allowed"). */
const canAutoplay = () => (typeof navigator === 'undefined' ? true : navigator.userActivation?.hasBeenActive ?? true)

export default function AudioPlayerBox({ src, text, turns, replayAllowed, onEnded }: AudioPlayerBoxProps) {
  const [playing, setPlaying] = useState(false)
  const [needsClick, setNeedsClick] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [notice, setNotice] = useState('')
  const [finished, setFinished] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const onEndedRef = useRef(onEnded)
  onEndedRef.current = onEnded
  const runId = useRef(0)
  const abortRef = useRef<AbortController | null>(null)
  // Latest content lives in a ref; playback restarts only when its *content key* changes.
  const contentRef = useRef({ src, text, turns })
  contentRef.current = { src, text, turns }
  const contentKey = JSON.stringify([src ?? null, text ?? null, turns ?? null])

  const finish = useCallback((id: number) => {
    if (id !== runId.current) return
    setPlaying(false)
    setFinished(true)
    onEndedRef.current()
  }, [])

  const play = useCallback(() => {
    const id = ++runId.current
    abortRef.current?.abort()
    const ctl = new AbortController()
    abortRef.current = ctl
    const { src, text, turns } = contentRef.current
    setNeedsClick(false)
    setFinished(false)
    const speakInBrowser = () => {
      if (turns && turns.length > 0) return speakDialogue(turns, ctl.signal)
      return text ? speak(text, { signal: ctl.signal }) : Promise.resolve()
    }
    const settings = loadSettings()
    const key = settings.geminiKey?.trim()
    if (!src && settings.geminiVoice && key && (text || turns?.length)) {
      setPreparing(true)
      setPlaying(false)
      void geminiClips({ text, turns }, key)
        .then(
          (clips) => {
            if (id !== runId.current) return
            setPreparing(false)
            setPlaying(true)
            return playBlobs(clips, ctl.signal)
          },
          (e: unknown) => {
            if (id !== runId.current) return
            setPreparing(false)
            setPlaying(true)
            setNotice(`${e instanceof Error ? e.message : 'Gemini voice failed'}. Using the browser voice.`)
            return speakInBrowser()
          },
        )
        .then(() => finish(id))
      return
    }
    setPlaying(true)
    if (src) {
      const a = audioRef.current
      if (!a) return finish(id)
      a.currentTime = 0
      a.play().catch(() => finish(id))
    } else if (text || turns?.length) {
      void speakInBrowser().then(() => finish(id))
    } else {
      finish(id)
    }
  }, [finish])

  useEffect(() => {
    // Opened by a direct link or a reload: wait for a click instead of failing silently.
    if (canAutoplay()) play()
    else setNeedsClick(true)
    return () => {
      runId.current++ // invalidate pending callbacks
      abortRef.current?.abort()
      cancelSpeech()
      audioRef.current?.pause()
    }
  }, [play, contentKey])

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{preparing ? 'Preparing audio…' : playing ? 'Playing…' : finished ? 'Audio finished' : needsClick ? 'Press Play to hear the recording.' : 'Audio'}</p>
      {notice && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{notice}</p>}
      {src && <audio ref={audioRef} src={src} onEnded={() => finish(runId.current)} />}
      {needsClick && (
        <button type="button" onClick={play} className="mt-2 min-h-[44px] rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          Play audio
        </button>
      )}
      {replayAllowed && finished && (
        <button type="button" onClick={play} className="mt-2 rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          Replay
        </button>
      )}
    </div>
  )
}
