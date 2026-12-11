import type { Section } from './types'

export const SECTIONS: { id: Section; title: string; blurb: string }[] = [
  { id: 'speaking-writing', title: 'Speaking & Writing', blurb: 'Read aloud, describe, summarise and write under exam timing.' },
  { id: 'reading', title: 'Reading', blurb: 'Passages, blanks and paragraph order, scored exactly.' },
  { id: 'listening', title: 'Listening', blurb: 'Lectures and discussions played aloud, then answered.' },
]

export const SECTION_TITLES: Record<Section, string> = Object.fromEntries(
  SECTIONS.map((s) => [s.id, s.title]),
) as Record<Section, string>

/** Literal class names so Tailwind keeps them. */
export const SECTION_ACCENTS: Record<Section, string> = {
  'speaking-writing': 'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
  reading: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
  listening: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
}
