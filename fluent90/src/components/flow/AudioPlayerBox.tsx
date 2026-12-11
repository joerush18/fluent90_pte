import { useCallback, useEffect, useRef, useState } from 'react'
import { cancelSpeech, speak, speakDialogue } from '../../audio/tts'

export interface AudioPlayerBoxProps {
  /** Audio file URL; if absent, `text` or `turns` is spoken with speech synthesis. */
  src?: string
  text?: string
  turns?: { speaker: number; text: string }[]
  replayAllowed: boolean
  onEnded: () => void
}

export default function AudioPlayerBox({ src, text, turns, replayAllowed, onEnded }: AudioPlayerBoxProps) {
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const onEndedRef = useRef(onEnded)
  onEndedRef.current = onEnded
  const runId = useRef(0)

  const finish = useCallback((id: number) => {
    if (id !== runId.current) return
    setPlaying(false)
    setFinished(true)
    onEndedRef.current()
  }, [])

  const play = useCallback(() => {
    const id = ++runId.current
    setPlaying(true)
    setFinished(false)
    if (src) {
      const a = audioRef.current
      if (!a) return finish(id)
      a.currentTime = 0
      a.play().catch(() => finish(id))
    } else if (turns && turns.length > 0) {
      void speakDialogue(turns).then(() => finish(id))
    } else if (text) {
      void speak(text).then(() => finish(id))
    } else {
      finish(id)
    }
  }, [src, text, turns, finish])

  useEffect(() => {
    play()
    return () => {
      runId.current++ // invalidate pending callbacks
      cancelSpeech()
      audioRef.current?.pause()
    }
  }, [play])

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-700">{playing ? 'Playing…' : finished ? 'Audio finished' : 'Audio'}</p>
      {src && <audio ref={audioRef} src={src} onEnded={() => finish(runId.current)} />}
      {replayAllowed && finished && (
        <button type="button" onClick={play} className="mt-2 rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50">
          Replay
        </button>
      )}
    </div>
  )
}
