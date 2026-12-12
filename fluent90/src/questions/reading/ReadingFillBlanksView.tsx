import { Fragment, useMemo, useState, type DragEvent } from 'react'
import type { ReadingFillBlanks } from '../../content/schema'
import { splitBlanks } from '../blanks'
import { Instruction, Panel, SubmitBar, passageText } from '../QuestionLayout'
import { seededShuffle } from '../shuffle'
import type { QuestionViewProps } from '../types'

const MIME = 'text/x-fluent90-word'

/** Where a word currently being moved comes from. */
type Source = { word: number; fromBlank: number | null }

/**
 * Drag-and-drop fill in the blanks. Words can be dragged with the native HTML5
 * drag API, or placed by keyboard/click: pick a word, then pick a blank.
 * Activating a filled blank with nothing picked returns its word to the bank.
 */
export default function ReadingFillBlanksView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<ReadingFillBlanks>) {
  const parts = useMemo(() => splitBlanks(question.passage), [question.passage])
  const bank = useMemo(() => seededShuffle(question.bank, question.id), [question])
  /** slots[i] = index into `bank` of the word in blank i. */
  const [slots, setSlots] = useState<(number | null)[]>(() => question.answers.map(() => null))
  const [picked, setPicked] = useState<Source | null>(null)
  const [dragging, setDragging] = useState<Source | null>(null)
  const [overBlank, setOverBlank] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const used = new Set(slots.filter((s): s is number => s != null))
  const filled = used.size

  function place(src: Source, blank: number) {
    setSlots((s) => {
      const next = [...s]
      if (src.fromBlank != null) next[src.fromBlank] = next[blank] // swap when moving between blanks
      next[blank] = src.word
      return next
    })
    setPicked(null)
    setAnnouncement(`Placed “${bank[src.word]}” in blank ${blank + 1}`)
  }

  function clear(blank: number) {
    const w = slots[blank]
    if (w == null) return
    setSlots((s) => s.map((x, i) => (i === blank ? null : x)))
    setPicked(null)
    setAnnouncement(`Returned “${bank[w]}” to the word bank`)
  }

  function activateBlank(blank: number) {
    if (picked) {
      if (picked.fromBlank === blank) setPicked(null)
      else place(picked, blank)
    } else {
      clear(blank)
    }
  }

  function startDrag(e: DragEvent, src: Source) {
    setDragging(src)
    setPicked(null)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData(MIME, String(src.word)) // Firefox needs data set to start a drag
  }

  function endDrag() {
    setDragging(null)
    setOverBlank(null)
  }

  function dropOnBlank(e: DragEvent, blank: number) {
    e.preventDefault()
    if (dragging && dragging.fromBlank !== blank) place(dragging, blank)
    endDrag()
  }

  function dropOnBank(e: DragEvent) {
    e.preventDefault()
    if (dragging?.fromBlank != null) clear(dragging.fromBlank)
    endDrag()
  }

  const allowDrop = (e: DragEvent) => {
    if (disabled || !dragging) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  return (
    <div className="space-y-6" onKeyDown={(e) => e.key === 'Escape' && setPicked(null)}>
      <Instruction>
        In the text below some words are missing. Drag words from the box below to the appropriate place in the
        text, or select a word and then a blank. There are more words than you need.
      </Instruction>
      <Panel>
        <p className={passageText}>
          {parts.map((part, k) => {
            if (typeof part === 'string') return <Fragment key={k}>{part}</Fragment>
            const w = slots[part]
            const word = w == null ? null : bank[w]
            const isOver = overBlank === part
            return (
              <button
                key={k}
                type="button"
                disabled={disabled}
                aria-label={word ? `Blank ${part + 1}: ${word}` : `Blank ${part + 1}, empty`}
                draggable={!disabled && w != null}
                onDragStart={(e) => w != null && startDrag(e, { word: w, fromBlank: part })}
                onDragEnd={endDrag}
                onDragOver={(e) => {
                  allowDrop(e)
                  if (dragging && overBlank !== part) setOverBlank(part)
                }}
                onDragLeave={() => setOverBlank((o) => (o === part ? null : o))}
                onDrop={(e) => dropOnBlank(e, part)}
                onClick={() => activateBlank(part)}
                className={
                  'mx-1 inline-flex h-8 min-w-[6.5rem] items-center justify-center rounded-lg border px-3 align-middle text-[15px] leading-none transition ' +
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-default ' +
                  (word
                    ? 'border-indigo-300 bg-indigo-50 font-medium text-indigo-900 hover:bg-indigo-100 dark:border-indigo-500/50 dark:bg-indigo-500/15 dark:text-indigo-100 dark:hover:bg-indigo-500/25'
                    : 'border-dashed border-slate-300 bg-slate-50 dark:border-slate-600 dark:bg-slate-800/60') +
                  (isOver || (picked && !disabled) ? ' ring-2 ring-indigo-400/50' : '')
                }
              >
                {word ?? <span className="sr-only">empty</span>}
              </button>
            )
          })}
        </p>
      </Panel>

      <div
        role="group"
        aria-label="Word bank"
        onDragOver={(e) => dragging?.fromBlank != null && allowDrop(e)}
        onDrop={dropOnBank}
        className="flex min-h-[4.5rem] flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/40"
      >
        {bank.map((word, i) =>
          used.has(i) ? null : (
            <button
              key={i}
              type="button"
              disabled={disabled}
              draggable={!disabled}
              aria-pressed={picked?.word === i && picked.fromBlank == null}
              onDragStart={(e) => startDrag(e, { word: i, fromBlank: null })}
              onDragEnd={endDrag}
              onClick={() => setPicked((p) => (p?.word === i ? null : { word: i, fromBlank: null }))}
              className={
                'h-9 rounded-lg border px-3.5 text-[15px] font-medium shadow-sm transition ' +
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60 ' +
                (picked?.word === i
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600') +
                (disabled ? '' : ' cursor-grab active:cursor-grabbing')
              }
            >
              {word}
            </button>
          ),
        )}
        {used.size === bank.length && (
          <span className="text-sm text-slate-400 dark:text-slate-500">All words placed</span>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal}
        disabled={disabled}
        onSubmit={() => onSubmit(slots.map((w) => (w == null ? '' : bank[w])))}
        hint={`${filled} of ${slots.length} blanks filled`}
      />
    </div>
  )
}
