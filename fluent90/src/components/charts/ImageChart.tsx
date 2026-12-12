import { useId, type ReactNode } from 'react'

/* ---------- Data shapes, one per chart kind ---------- */

/** Bar and line charts: one value per label for each series. */
export type SeriesData = { unit?: string; labels: string[]; series: { name: string; values: number[] }[] }
/** Pie chart: slice values are percentages that add up to 100. */
export type PieData = { slices: { label: string; value: number }[] }
export type TableData = { columns: string[]; rows: string[][] }
export type ProcessData = { steps: string[] }
export type MapTone = 'building' | 'green' | 'water' | 'road' | 'open'
/** Map / site plan on a 0–100 grid (x right, y down); north is up. */
export type MapData = { areas: { label: string; x: number; y: number; w: number; h: number; tone: MapTone }[] }

export type ChartSpec =
  | { kind: 'bar'; title: string; data: SeriesData }
  | { kind: 'line'; title: string; data: SeriesData }
  | { kind: 'pie'; title: string; data: PieData }
  | { kind: 'table'; title: string; data: TableData }
  | { kind: 'process'; title: string; data: ProcessData }
  | { kind: 'map'; title: string; data: MapData }

export type ChartKind = ChartSpec['kind']
export const CHART_KINDS: ChartKind[] = ['bar', 'line', 'pie', 'table', 'process', 'map']

/* ---------- Text summary (for aria-describedby) ---------- */

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

export function describeChart(spec: ChartSpec): string {
  switch (spec.kind) {
    case 'bar':
    case 'line': {
      const { unit, labels, series } = spec.data
      const u = unit ? ` (${unit})` : ''
      const body = series
        .map((s) => `${s.name}: ${labels.map((l, i) => `${l} ${fmt(s.values[i])}`).join(', ')}`)
        .join('; ')
      return `${spec.kind === 'bar' ? 'Bar' : 'Line'} chart${u}. ${body}.`
    }
    case 'pie':
      return `Pie chart. ${spec.data.slices.map((s) => `${s.label} ${fmt(s.value)}%`).join(', ')}.`
    case 'table':
      return `Table with columns ${spec.data.columns.join(', ')}. ${spec.data.rows.map((r) => r.join(', ')).join('; ')}.`
    case 'process':
      return `Process in ${spec.data.steps.length} steps: ${spec.data.steps.map((s, i) => `${i + 1}. ${s}`).join(' ')}`
    case 'map':
      return `Map, north at the top. ${spec.data.areas.map((a) => `${a.label} ${position(a)}`).join('; ')}.`
  }
}

function position(a: { x: number; y: number; w: number; h: number }): string {
  const cx = a.x + a.w / 2
  const cy = a.y + a.h / 2
  const v = cy < 34 ? 'north' : cy > 66 ? 'south' : ''
  const h = cx < 34 ? 'west' : cx > 66 ? 'east' : ''
  return v || h ? `in the ${v}${v && h ? '-' : ''}${h}` : 'in the centre'
}

/* ---------- Drawing helpers ---------- */

const W = 640
const H = 360

/** Series colours, legible on light and dark backgrounds. */
const FILLS = ['fill-indigo-500 dark:fill-indigo-400', 'fill-amber-500 dark:fill-amber-400', 'fill-emerald-500 dark:fill-emerald-400', 'fill-rose-500 dark:fill-rose-400', 'fill-sky-500 dark:fill-sky-400', 'fill-violet-500 dark:fill-violet-400', 'fill-lime-500 dark:fill-lime-400', 'fill-orange-500 dark:fill-orange-400']
const STROKES = ['stroke-indigo-500 dark:stroke-indigo-400', 'stroke-amber-500 dark:stroke-amber-400', 'stroke-emerald-500 dark:stroke-emerald-400', 'stroke-rose-500 dark:stroke-rose-400']

const TONES: Record<MapTone, string> = {
  building: 'fill-slate-300 stroke-slate-500 dark:fill-slate-600 dark:stroke-slate-400',
  green: 'fill-emerald-200 stroke-emerald-500 dark:fill-emerald-800 dark:stroke-emerald-500',
  water: 'fill-sky-200 stroke-sky-500 dark:fill-sky-800 dark:stroke-sky-400',
  road: 'fill-amber-100 stroke-amber-500 dark:fill-amber-900 dark:stroke-amber-500',
  open: 'fill-transparent stroke-current',
}

/** A "nice" axis maximum (1, 2, 2.5, 5 × 10^n) at or above the largest value. */
function niceMax(v: number): number {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p
  return 10 * p
}

/** Splits text into lines of at most `max` characters. */
function wrap(text: string, max: number): string[] {
  const lines: string[] = []
  let cur = ''
  for (const w of text.split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur)
      cur = w
    } else cur = cur ? `${cur} ${w}` : w
  }
  if (cur) lines.push(cur)
  return lines
}

function Lines({ x, y, lines, lh = 16, ...rest }: { x: number; y: number; lines: string[]; lh?: number } & Record<string, unknown>) {
  const top = y - ((lines.length - 1) * lh) / 2
  return (
    <text x={x} y={top} textAnchor="middle" dominantBaseline="middle" className="fill-current" {...rest}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} y={top + i * lh}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

function Legend({ names, y }: { names: string[]; y: number }) {
  if (names.length < 2) return null
  const step = 140
  const x0 = W / 2 - (names.length * step) / 2
  return (
    <g fontSize={13}>
      {names.map((n, i) => (
        <g key={n} transform={`translate(${x0 + i * step}, ${y})`}>
          <rect width={12} height={12} y={-10} rx={2} className={FILLS[i % FILLS.length]} />
          <text x={18} className="fill-current">
            {n}
          </text>
        </g>
      ))}
    </g>
  )
}

function SeriesChart({ data, line }: { data: SeriesData; line: boolean }) {
  const { labels, series, unit } = data
  const legend = series.length > 1
  const left = 64
  const right = W - 20
  const top = 40
  const bottom = H - (legend ? 70 : 48)
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)))
  const y = (v: number) => bottom - (v / max) * (bottom - top)
  const band = (right - left) / labels.length
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const groupW = band * 0.7
  const barW = groupW / series.length
  return (
    <>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={left} x2={right} y1={y(t)} y2={y(t)} className="stroke-current" strokeOpacity={0.15} />
          <text x={left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={12} className="fill-current">
            {fmt(t)}
          </text>
        </g>
      ))}
      {unit && (
        <text x={left - 8} y={top - 16} textAnchor="end" fontSize={12} className="fill-current">
          {unit}
        </text>
      )}
      <line x1={left} x2={right} y1={bottom} y2={bottom} className="stroke-current" strokeOpacity={0.6} />
      {labels.map((l, i) => (
        <text key={l} x={left + band * (i + 0.5)} y={bottom + 20} textAnchor="middle" fontSize={12} className="fill-current">
          {l}
        </text>
      ))}
      {line
        ? series.map((s, si) => {
            const pts = s.values.map((v, i) => [left + band * (i + 0.5), y(v)] as const)
            return (
              <g key={s.name}>
                <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" strokeWidth={2.5} className={STROKES[si % STROKES.length]} />
                {pts.map(([px, py], i) => (
                  <circle key={i} cx={px} cy={py} r={4} className={FILLS[si % FILLS.length]} />
                ))}
              </g>
            )
          })
        : labels.map((_, i) =>
            series.map((s, si) => {
              const x = left + band * i + (band - groupW) / 2 + si * barW
              return <rect key={`${i}-${si}`} x={x + 1} y={y(s.values[i])} width={barW - 2} height={bottom - y(s.values[i])} rx={2} className={FILLS[si % FILLS.length]} />
            }),
          )}
      <Legend names={series.map((s) => s.name)} y={H - 20} />
    </>
  )
}

function PieChart({ data }: { data: PieData }) {
  const cx = 190
  const cy = 190
  const r = 140
  const total = data.slices.reduce((a, s) => a + s.value, 0) || 1
  let angle = -Math.PI / 2
  const arcs = data.slices.map((s, i) => {
    const a0 = angle
    const a1 = angle + (s.value / total) * Math.PI * 2
    angle = a1
    const large = a1 - a0 > Math.PI ? 1 : 0
    const p = (a: number) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`
    const d = s.value >= total ? `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0` : `M${cx},${cy}L${p(a0)}A${r},${r} 0 ${large},1 ${p(a1)}Z`
    return <path key={s.label} d={d} className={`${FILLS[i % FILLS.length]} stroke-white dark:stroke-slate-900`} strokeWidth={2} />
  })
  return (
    <>
      <g transform="translate(0,-10)">{arcs}</g>
      <g fontSize={14}>
        {data.slices.map((s, i) => (
          <g key={s.label} transform={`translate(370, ${80 + i * 30})`}>
            <rect width={14} height={14} y={-11} rx={2} className={FILLS[i % FILLS.length]} />
            <text x={22} className="fill-current">{`${s.label} — ${fmt(s.value)}%`}</text>
          </g>
        ))}
      </g>
    </>
  )
}

function TableChart({ data }: { data: TableData }) {
  const { columns, rows } = data
  const left = 20
  const colW = (W - 40) / columns.length
  const rowH = Math.min(40, (H - 50) / (rows.length + 1))
  const top = 30
  return (
    <g fontSize={14}>
      <rect x={left} y={top} width={W - 40} height={rowH} className="fill-slate-200 dark:fill-slate-700" />
      {columns.map((c, i) => (
        <text key={c} x={left + colW * (i + 0.5)} y={top + rowH / 2} textAnchor="middle" dominantBaseline="middle" fontWeight={600} className="fill-current">
          {c}
        </text>
      ))}
      {rows.map((row, ri) => (
        <g key={ri}>
          <line x1={left} x2={W - 20} y1={top + rowH * (ri + 2)} y2={top + rowH * (ri + 2)} className="stroke-current" strokeOpacity={0.2} />
          {row.map((cell, ci) => (
            <text key={ci} x={left + colW * (ci + 0.5)} y={top + rowH * (ri + 1.5)} textAnchor="middle" dominantBaseline="middle" className="fill-current">
              {cell}
            </text>
          ))}
        </g>
      ))}
    </g>
  )
}

function ProcessChart({ data }: { data: ProcessData }) {
  const n = data.steps.length
  const perRow = n > 4 ? Math.ceil(n / 2) : n
  const rowsN = Math.ceil(n / perRow)
  const gap = 36
  const boxW = (W - 40 - gap * (perRow - 1)) / perRow
  const boxH = 84
  const rowY = (r: number) => (rowsN === 1 ? H / 2 - boxH / 2 : 50 + r * (boxH + 70))
  const pos = (i: number) => {
    const r = Math.floor(i / perRow)
    const c = i % perRow
    return { x: 20 + c * (boxW + gap), y: rowY(r), r, c }
  }
  const markerId = useId().replace(/:/g, '')
  return (
    <g fontSize={13}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0,0L10,5L0,10z" className="fill-current" />
        </marker>
      </defs>
      {data.steps.map((s, i) => {
        const p = pos(i)
        return (
          <g key={i}>
            <rect x={p.x} y={p.y} width={boxW} height={boxH} rx={10} className="fill-indigo-50 stroke-indigo-400 dark:fill-indigo-500/15 dark:stroke-indigo-400" />
            <text x={p.x + 10} y={p.y + 18} fontSize={11} fontWeight={600} className="fill-current" opacity={0.7}>
              {i + 1}
            </text>
            <Lines x={p.x + boxW / 2} y={p.y + boxH / 2 + 4} lines={wrap(s, Math.max(10, Math.floor(boxW / 7.5)))} />
          </g>
        )
      })}
      {data.steps.slice(1).map((_, k) => {
        const a = pos(k)
        const b = pos(k + 1)
        const d =
          a.r === b.r
            ? `M${a.x + boxW},${a.y + boxH / 2}L${b.x - 2},${b.y + boxH / 2}`
            : `M${a.x + boxW / 2},${a.y + boxH}V${a.y + boxH + 35}H${b.x + boxW / 2}V${b.y - 2}`
        return <path key={k} d={d} fill="none" strokeWidth={2} className="stroke-current" markerEnd={`url(#${markerId})`} />
      })}
    </g>
  )
}

function MapChart({ data }: { data: MapData }) {
  const left = 20
  const top = 20
  const mw = W - 90
  const mh = H - 40
  const sx = (v: number) => left + (v / 100) * mw
  const sy = (v: number) => top + (v / 100) * mh
  return (
    <g fontSize={13}>
      <rect x={left} y={top} width={mw} height={mh} fill="none" className="stroke-current" strokeOpacity={0.4} />
      {data.areas.map((a) => {
        const w = (a.w / 100) * mw
        const h = (a.h / 100) * mh
        return (
          <g key={a.label}>
            <rect x={sx(a.x)} y={sy(a.y)} width={w} height={h} rx={4} strokeWidth={1.5} className={TONES[a.tone]} />
            <Lines x={sx(a.x) + w / 2} y={sy(a.y) + h / 2} lines={wrap(a.label, Math.max(6, Math.floor(w / 7.5)))} />
          </g>
        )
      })}
      <g transform={`translate(${W - 35}, 60)`}>
        <path d="M0,-28L9,0H-9z" className="fill-current" />
        <text y={18} textAnchor="middle" fontWeight={700} className="fill-current">
          N
        </text>
      </g>
    </g>
  )
}

/* ---------- Component ---------- */

/**
 * Draws a Describe Image stimulus as SVG. Colours follow the text colour
 * (currentColor) and Tailwind dark-mode classes, so the chart is legible in
 * either theme. The title and a full text summary are exposed to screen readers.
 */
export default function ImageChart({ chart, className = '' }: { chart: ChartSpec; className?: string }) {
  const titleId = useId()
  const descId = useId()
  let body: ReactNode
  switch (chart.kind) {
    case 'bar':
      body = <SeriesChart data={chart.data} line={false} />
      break
    case 'line':
      body = <SeriesChart data={chart.data} line />
      break
    case 'pie':
      body = <PieChart data={chart.data} />
      break
    case 'table':
      body = <TableChart data={chart.data} />
      break
    case 'process':
      body = <ProcessChart data={chart.data} />
      break
    case 'map':
      body = <MapChart data={chart.data} />
      break
  }
  return (
    <figure className={`space-y-3 ${className}`}>
      <figcaption className="text-center text-base font-semibold text-slate-800 dark:text-slate-100" aria-hidden>
        {chart.title}
      </figcaption>
      <svg
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full text-slate-700 dark:text-slate-200"
        fontFamily="inherit"
      >
        <title id={titleId}>{chart.title}</title>
        {body}
      </svg>
      <p id={descId} className="sr-only">
        {describeChart(chart)}
      </p>
    </figure>
  )
}
