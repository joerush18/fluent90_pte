import type { RepeatSentence } from '../schema'

const SENTENCES: [string, 1 | 2 | 3][] = [
  ['The library will close early on Friday afternoon.', 1],
  ['Please submit your assignment through the online portal.', 1],
  ['Our first lecture has been moved to the main hall.', 1],
  ['Students must register for the field trip by Wednesday.', 1],
  ['The results of the survey will be published next month.', 2],
  ['Most of the reading list is available in electronic form.', 2],
  ['You can book a meeting with your tutor during office hours.', 2],
  ['The laboratory is closed while new safety equipment is installed.', 2],
  ['Climate scientists rely on data collected over several decades.', 3],
  ['A reliable sample is essential for drawing valid conclusions.', 3],
  ['The committee postponed its decision until further evidence was available.', 3],
  ['Several factors contributed to the rapid growth of the city.', 3],
]

/** Repeat Sentence: one short sentence, heard once and repeated exactly. */
export const repeatSentence: RepeatSentence[] = SENTENCES.map(([sentence, difficulty], i) => ({
  id: `repeat-sentence-${String(i + 1).padStart(2, '0')}`,
  type: 'repeat-sentence',
  difficulty,
  audio: { script: sentence },
  sentence,
}))
