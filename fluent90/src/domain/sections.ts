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
/** Outlined pastel tiles with ink text (readable in both themes: the fill stays light). */
export const SECTION_ACCENTS: Record<Section, string> = {
  'speaking-writing': 'border-2 border-ink bg-pink-pastel text-ink dark:border-slate-400',
  reading: 'border-2 border-ink bg-pastel-blue text-ink dark:border-slate-400',
  listening: 'border-2 border-ink bg-pastel-mint text-ink dark:border-slate-400',
}
