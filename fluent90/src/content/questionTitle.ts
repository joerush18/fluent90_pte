import type { Question } from './schema'

const WORDS = 8

/**
 * A short label for a question row: the first words of what the screen shows before you answer.
 * Audio-only questions get '' so the list never reveals what you are about to hear.
 */
export function questionTitle(q: Question): string {
  const source =
    ('prompt' in q && q.prompt) ||
    ('situation' in q && q.situation) ||
    ('passage' in q && q.passage) ||
    (q.type === 'read-aloud' && q.text) ||
    (q.type === 'describe-image' && q.chart.title) ||
    ''
  const words = source.split(/\s+/).filter(Boolean)
  return words.length > WORDS ? `${words.slice(0, WORDS).join(' ').replace(/[,;:.]$/, '')}…` : words.join(' ')
}
