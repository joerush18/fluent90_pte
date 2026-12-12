import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import type { ReorderParagraphs } from '../../content/schema'
import { Instruction, SubmitBar } from '../QuestionLayout'
import { derangedOrder } from '../shuffle'
import type { QuestionViewProps } from '../types'

const MIME = 'text/x-fluent90-paragraph'

/** The first few words of a paragraph, so each move button says which paragraph it moves. */
export function excerpt(text: string, words = 6): string {
  const all = text.trim().split(/\s+/)
  const head = all.slice(0, words).join(' ').replace(/[,;:.]+$/, '')
  return all.length > words ? `${head}…` : head
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

export default function ReorderParagraphsView({ question, strict, disabled, onSubmit, submitSignal }: QuestionViewProps<ReorderParagraphs>) {
  const initial = useMemo(
    () => derangedOrder(question.paragraphs.length, question.id).map((i) => question.paragraphs[i].id),
    [question],
  )
  const byId = useMemo(() => new Map(question.paragraphs.map((p) => [p.id, p.text])), [question])
  const [order, setOrder] = useState<string[]>(initial)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const pendingFocus = useRef<{ id: string; dir: 'up' | 'down' } | null>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())

  // Keep keyboard focus on the moved paragraph's control after a reorder.
  useEffect(() => {
    const f = pendingFocus.current
    if (!f) return
    pendingFocus.current = null
    const want = buttons.current.get(`${f.id}:${f.dir}`)
    const other = buttons.current.get(`${f.id}:${f.dir === 'up' ? 'down' : 'up'}`)
    ;(want && !want.disabled ? want : other)?.focus()
  }, [order])

  function moveTo(id: string, to: number, focusDir?: 'up' | 'down') {
    const from = order.indexOf(id)
    if (from < 0 || to < 0 || to >= order.length || from === to) return
    if (focusDir) pendingFocus.current = { id, dir: focusDir }
    setOrder((o) => move(o, from, to))
    setAnnouncement(`Moved to position ${to + 1} of ${order.length}`)
  }

  function onKeyDown(e: KeyboardEvent, id: string, index: number) {
    if (disabled || !e.altKey) return
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveTo(id, index - 1, 'up')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveTo(id, index + 1, 'down')
    }
  }

  function onDragStart(e: DragEvent, id: string) {
    setDragId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData(MIME, id) // Firefox needs data set to start a drag
  }

  function onDrop(e: DragEvent, targetId: string) {
    e.preventDefault()
    const id = dragId ?? e.dataTransfer.getData(MIME)
    if (id && byId.has(id)) moveTo(id, order.indexOf(targetId))
    setDragId(null)
    setOverId(null)
  }

  return (
    <div className="space-y-6">
      <Instruction>
        The paragraphs below are in a random order. Drag them, or use the arrow buttons, to restore the original
        order. Tip: focus a paragraph&rsquo;s button and press Alt + ↑/↓.
      </Instruction>
      <ol aria-label="Paragraphs" className="space-y-3">
        {order.map((id, index) => {
          const dragging = dragId === id
          const over = overId === id && dragId !== id
          return (
            <li
              key={id}
              draggable={!disabled}
              onDragStart={(e) => onDragStart(e, id)}
              onDragOver={(e) => {
                if (disabled) return
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (overId !== id) setOverId(id)
              }}
              onDragLeave={() => setOverId((o) => (o === id ? null : o))}
              onDrop={(e) => onDrop(e, id)}
              onDragEnd={() => {
                setDragId(null)
                setOverId(null)
              }}
              className={
                'group flex items-stretch gap-4 rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ' +
                'dark:bg-slate-900/60 ' +
                (over
                  ? 'border-indigo-400 ring-2 ring-indigo-400/40 dark:border-indigo-500'
                  : 'border-slate-200 dark:border-slate-800') +
                (dragging ? ' opacity-40' : '') +
                (disabled ? '' : ' cursor-grab active:cursor-grabbing')
              }
            >
              <div className="flex flex-col items-center gap-2 pt-0.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {index + 1}
                </span>
                {!disabled && (
                  <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 fill-slate-300 dark:fill-slate-600">
                    {[5, 10, 15].flatMap((y) => [7, 13].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.5} />))}
                  </svg>
                )}
              </div>
              <p className="flex-1 text-[15px] leading-7 text-slate-700 dark:text-slate-200">{byId.get(id)}</p>
              <div className="flex flex-col justify-center gap-1">
                {(['up', 'down'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    ref={(el) => {
                      if (el) buttons.current.set(`${id}:${dir}`, el)
                      else buttons.current.delete(`${id}:${dir}`)
                    }}
                    aria-label={`Move ${dir}, paragraph ${index + 1}: ${excerpt(byId.get(id) ?? '')}`}
                    disabled={disabled || (dir === 'up' ? index === 0 : index === order.length - 1)}
                    onClick={() => moveTo(id, dir === 'up' ? index - 1 : index + 1, dir)}
                    onKeyDown={(e) => onKeyDown(e, id, index)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <svg aria-hidden viewBox="0 0 20 20" className={`h-4 w-4 fill-current ${dir === 'down' ? 'rotate-180' : ''}`}>
                      <path d="M10 5.5 4.5 11l1.4 1.4L10 8.3l4.1 4.1 1.4-1.4z" />
                    </svg>
                  </button>
                ))}
              </div>
            </li>
          )
        })}
      </ol>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <SubmitBar
        strict={strict}
        submitSignal={submitSignal} disabled={disabled} onSubmit={() => onSubmit(order)} />
    </div>
  )
}
