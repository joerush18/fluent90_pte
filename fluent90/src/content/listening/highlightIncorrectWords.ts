import type { HighlightIncorrectWords } from '../schema'
import { hiw } from './helpers'

/** `[spoken|shown]`: the audio says the first word, the transcript shows the second. */
export const highlightIncorrectWords: HighlightIncorrectWords[] = [
  {
    id: 'highlight-incorrect-words-01',
    type: 'highlight-incorrect-words',
    difficulty: 1,
    ...hiw(
      'Glaciers in many mountain regions are shrinking at an [accelerating|steady] rate. As they melt, they release water that has been stored as ice for centuries, and for a while this actually [increases|reduces] the flow of the rivers they feed. Farmers and cities downstream may benefit from this extra water in the short term. However, once a glacier becomes small enough, the summer meltwater begins to decline, a turning point that researchers call peak water. In parts of the Andes and Central Asia, some rivers may already have passed this point. The consequences are most serious during dry [summers|winters], when glacial melt can provide most of the water in a river. Planning for reduced supplies, through storage and more efficient [irrigation|transport], is therefore becoming an urgent task.',
    ),
  },
  {
    id: 'highlight-incorrect-words-02',
    type: 'highlight-incorrect-words',
    difficulty: 2,
    ...hiw(
      'Many structures built by the ancient Romans are still standing after two thousand years, while some modern concrete begins to [crack|crumble] within decades. Researchers have long tried to understand why. Part of the answer lies in the ingredients. Roman builders mixed lime with volcanic ash, which reacts chemically to form [durable|fragile] minerals. More recently, scientists studying samples from Roman walls examined small white lumps of lime that had once been taken as evidence of careless mixing. Instead, these lumps appear to give the concrete a kind of self-healing ability. When tiny cracks form and water [seeps|pours] in, the lime dissolves and then hardens again, sealing the gap. Engineers are now exploring whether similar techniques could make modern buildings last longer and reduce the environmental cost of repairs.',
    ),
  },
  {
    id: 'highlight-incorrect-words-03',
    type: 'highlight-incorrect-words',
    difficulty: 2,
    ...hiw(
      'The idea of the fifteen-minute city has become popular among urban planners in recent years. The aim is that residents should be able to reach most of their daily needs, such as shops, schools, doctors and parks, within a short walk or bike ride from home. Supporters argue that this reduces traffic and [emissions|noise], strengthens local communities, and saves people time that would otherwise be spent [commuting|shopping]. Paris has become the best-known example, creating new cycle lanes and closing some streets outside schools to cars. Critics, however, worry that the concept could [raise|lower] housing costs in well-served neighbourhoods, pushing residents on lower incomes further out. Others point out that it is far easier to apply in dense older cities than in suburbs that were designed around the car.',
    ),
  },
  {
    id: 'highlight-incorrect-words-04',
    type: 'highlight-incorrect-words',
    difficulty: 3,
    ...hiw(
      'Sleep has been found in almost every animal that scientists have studied, from fruit flies to whales, which suggests that it serves some essential purpose. Yet some species have evolved unusual ways of sleeping. Dolphins, for example, need to come to the surface regularly to [breathe|feed], so they cannot become fully unconscious for long periods. Instead, they rest one half of the brain at a time while the other half remains [alert|active], often keeping one eye open to watch for predators. Some birds do something similar, especially when they sleep at the [edge|centre] of a group, where they are most exposed to danger. Studying these animals may help researchers understand which functions of sleep are truly [universal|optional] and which depend on how a species lives.',
    ),
  },
  {
    id: 'highlight-incorrect-words-05',
    type: 'highlight-incorrect-words',
    difficulty: 3,
    ...hiw(
      'Thousands of active satellites now orbit the Earth, providing services such as weather forecasting, navigation and communications. Alongside them are millions of pieces of debris, from old rocket stages to fragments smaller than a fingernail. Because objects in low orbit travel at around eight kilometres per second, even a tiny fragment can seriously damage a spacecraft. The greatest concern is a chain reaction, in which one collision creates debris that causes further collisions, eventually making some orbits too dangerous to use. To reduce the risk, space agencies now expect many new satellites to [leave|enter] their orbits within a set period after their missions end, usually by burning up in the atmosphere. Several companies are also testing ways to [capture|repair] old satellites and remove them.',
    ),
  },
]
