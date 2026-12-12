import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '../../dashboard/stats'
import { SKILL_SERIES } from './skills'


const ORDER = new Map<unknown, number>(SKILL_SERIES.map((s, i) => [s.key, i]))

const short = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** Recharts lives in this file only, so it loads in its own chunk when the Dashboard shows a chart. */
export default function TrendChart({ points }: { points: TrendPoint[] }) {
  const data = points.map((p) => ({ date: p.date, ...p.skills }))
  return (
    <div className="h-72 w-full" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={short}
            tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--chart-grid)' }}
            minTickGap={24}
          />
          <YAxis
            domain={[10, 90]}
            ticks={[10, 30, 50, 70, 90]}
            tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            itemSorter={(item) => ORDER.get(item.dataKey) ?? 0}
            labelFormatter={(d) => short(String(d))}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid var(--chart-grid)',
              background: 'var(--chart-surface)',
              color: 'var(--chart-text)',
              fontSize: 13,
            }}
            labelStyle={{ color: 'var(--chart-text)', fontWeight: 600 }}
            cursor={{ stroke: 'var(--chart-axis)', strokeDasharray: '3 3' }}
          />
          <Legend itemSorter={null} iconType="plainline" wrapperStyle={{ fontSize: 13, color: 'var(--chart-axis)' }} />
          {SKILL_SERIES.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--chart-grid)' }}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
