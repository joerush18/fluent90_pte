import type { WriteFromDictation } from '../schema'

const wfd = (n: string, difficulty: 1 | 2 | 3, sentence: string): WriteFromDictation => ({
  id: `write-from-dictation-${n}`,
  type: 'write-from-dictation',
  difficulty,
  audio: { script: sentence },
  sentence,
})

export const writeFromDictation: WriteFromDictation[] = [
  wfd('01', 1, 'The library will be closed on Monday for essential maintenance work.'),
  wfd('02', 1, 'Please make sure your mobile phones are switched off during the examination.'),
  wfd('03', 1, 'The lecture on renewable energy has been moved to the main hall.'),
  wfd('04', 2, 'Students must submit their assignments through the online portal before the deadline.'),
  wfd('05', 2, 'Regular exercise has been shown to improve both physical and mental health.'),
  wfd('06', 2, 'Climate change is expected to affect agricultural production in many regions.'),
  wfd('07', 3, 'Applicants should provide evidence of their academic qualifications and relevant work experience.'),
  wfd('08', 3, 'The findings of the research will be published in an international journal next year.'),
]
