import type { AnswerShortQuestion } from '../schema'

const ITEMS: [string, string[], 1 | 2 | 3][] = [
  ['What instrument do we use to measure temperature?', ['thermometer'], 1],
  ['How many days are there in a week?', ['seven', '7'], 1],
  ['Which is the largest continent by area?', ['Asia'], 1],
  ['What do bees collect from flowers to make honey?', ['nectar'], 1],
  ['What is frozen water called?', ['ice'], 1],
  ['Which planet is closest to the sun?', ['Mercury'], 2],
  ['What is the name of the book of maps you might use in a geography class?', ['atlas', 'an atlas'], 2],
  ['How many sides does a triangle have?', ['three', '3'], 1],
  ['What organ pumps blood around the human body?', ['heart', 'the heart'], 2],
  ['If a meeting starts at nine and lasts two hours, at what time does it finish?', ['eleven', '11'], 2],
  ['What gas do plants absorb from the air to make their food?', ['carbon dioxide', 'CO2'], 3],
  ['What do we call a person who studies the stars and planets?', ['astronomer', 'an astronomer'], 3],
]

/** Answer Short Question: a factual question answered in a word or two. */
export const answerShortQuestion: AnswerShortQuestion[] = ITEMS.map(([question, acceptedAnswers, difficulty], i) => ({
  id: `answer-short-question-${String(i + 1).padStart(2, '0')}`,
  type: 'answer-short-question',
  difficulty,
  audio: { script: question },
  acceptedAnswers,
}))
