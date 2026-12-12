import type { Skill } from '../../domain/types'

/** Chart and tile colours per skill, in fixed order (CSS variables set in index.css). */
export const SKILL_SERIES: { key: Skill; label: string; color: string }[] = [
  { key: 'speaking', label: 'Speaking', color: 'var(--series-1)' },
  { key: 'writing', label: 'Writing', color: 'var(--series-2)' },
  { key: 'reading', label: 'Reading', color: 'var(--series-3)' },
  { key: 'listening', label: 'Listening', color: 'var(--series-4)' },
]
