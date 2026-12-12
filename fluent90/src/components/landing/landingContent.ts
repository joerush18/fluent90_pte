import type { Skill } from '../../domain/types'

/** Shown until the user has a scored answer; always labelled as an example. */
export const EXAMPLE_PROGRESS: { overall: number; skills: Record<Skill, number>; streak: number } = {
  overall: 64,
  skills: { speaking: 61, writing: 66, reading: 70, listening: 58 },
  streak: 4,
}

export const TESTIMONIAL_LABEL = 'Sample quotes — illustrative, not real reviews'

/** Placeholder quotes in the voice of a typical learner; replace with real ones. */
export const TESTIMONIALS: { initials: string; role: string; quote: string }[] = [
  {
    initials: 'AK',
    role: 'Nurse applying for registration',
    quote: 'Ten minutes of Repeat Sentence every morning, and I could actually hear myself getting faster.',
  },
  {
    initials: 'MR',
    role: 'Graduate student',
    quote: 'The mock test timer made me stop over-checking my essays. I finally finished with time to spare.',
  },
  {
    initials: 'LT',
    role: 'Engineer moving abroad',
    quote: 'Seeing my weakest question types on the dashboard told me exactly what to practise next.',
  },
]
