import type { RwFillBlanks } from '../schema'
import { blank } from './helpers'

export const rwFillBlanks: RwFillBlanks[] = [
  {
    id: 'rw-fill-blanks-01',
    type: 'rw-fill-blanks',
    difficulty: 1,
    passage:
      'Coral reefs cover less than one percent of the ocean floor, yet they {{0}} roughly a quarter of all marine species. This extraordinary diversity depends on a delicate partnership between coral polyps and microscopic algae that live inside their tissues. The algae provide the polyps with energy through photosynthesis, while the polyps offer the algae a protected {{1}} and the compounds they need to grow. When ocean temperatures rise even slightly, this relationship can break down. The stressed polyps expel their algae, leaving the coral pale, a process known as bleaching. A bleached reef is not necessarily dead, but it is far more {{2}} to disease and starvation. Scientists studying reefs in several oceans have found that colonies exposed to variable temperatures over many years tend to {{3}} better during heat waves. This finding has encouraged researchers to explore whether such resilient corals could be used to {{4}} damaged reefs in the future.',
    blanks: [
      blank('support', 'resemble', 'consume', 'replace'),
      blank('environment', 'exhibition', 'argument', 'appointment'),
      blank('vulnerable', 'immune', 'indifferent', 'resistant'),
      blank('survive', 'ignore', 'predict', 'divide'),
      blank('restore', 'abandon', 'measure', 'disguise'),
    ],
  },
  {
    id: 'rw-fill-blanks-02',
    type: 'rw-fill-blanks',
    difficulty: 1,
    passage:
      'The printing press, developed in Europe in the middle of the fifteenth century, transformed the way knowledge was shared. Before its invention, books were copied by hand, a slow and expensive process that kept them {{0}} to monasteries, universities and wealthy individuals. Movable metal type allowed printers to produce hundreds of identical copies in a fraction of the time. As the cost of books fell, literacy rates gradually {{1}} across the continent. Ideas that once circulated among a small elite could now reach merchants, craftsmen and farmers. Historians also point out that printing helped to {{2}} the spelling and grammar of many languages, because printers favoured consistent forms that readers in different regions could understand. Authorities were quick to recognise the power of the new technology, and many introduced licensing systems to {{3}} what could be published. Despite such efforts, the flow of printed material proved impossible to {{4}} completely.',
    blanks: [
      blank('confined', 'offered', 'invited', 'delivered'),
      blank('increased', 'collapsed', 'vanished', 'hesitated'),
      blank('standardise', 'complicate', 'dismiss', 'interrupt'),
      blank('control', 'celebrate', 'inherit', 'imagine'),
      blank('suppress', 'estimate', 'purchase', 'illustrate'),
    ],
  },
  {
    id: 'rw-fill-blanks-03',
    type: 'rw-fill-blanks',
    difficulty: 2,
    passage:
      'Sleep is often treated as a luxury, yet research increasingly shows that it is a biological necessity. During deep sleep, the brain consolidates the memories formed during the day, transferring important information from short-term to long-term storage. Adults who regularly sleep for fewer than six hours a night perform {{0}} on tests of attention and problem solving than those who rest for seven or eight hours. The consequences are not limited to mental performance. Chronic sleep deprivation is associated with a higher {{1}} of heart disease, diabetes and depression. Some researchers suggest that the modern habit of using bright screens late at night is partly {{2}}, because artificial light suppresses the hormone that signals the body it is time to rest. Public health campaigns therefore encourage people to keep regular bedtimes and to {{3}} their exposure to screens before sleeping. Such advice is simple, but its benefits can be {{4}}.',
    blanks: [
      blank('worse', 'faster', 'louder', 'brighter'),
      blank('risk', 'ceremony', 'discount', 'speculation'),
      blank('responsible', 'ambitious', 'fortunate', 'ornamental'),
      blank('limit', 'extend', 'schedule', 'remember'),
      blank('substantial', 'accidental', 'reluctant', 'ancient'),
    ],
  },
  {
    id: 'rw-fill-blanks-04',
    type: 'rw-fill-blanks',
    difficulty: 2,
    passage:
      'Many companies now describe themselves as customer-centred, but few can explain what that means in practice. At its core, the idea is that every decision, from product design to billing procedures, should be judged by its effect on the people who buy the service. Firms that adopt this approach often begin by collecting detailed feedback and then {{0}} it to identify the points at which customers become frustrated. One airline, for example, discovered that passengers were less upset by delays themselves than by the lack of {{1}} information about them. By training staff to give honest and frequent updates, the airline significantly {{2}} complaints. Critics argue that the strategy can be taken too far, since customers do not always know what they want and may {{3}} innovations that later become popular. The most successful organisations therefore balance listening to customers with a willingness to {{4}} new ideas of their own.',
    blanks: [
      blank('analysing', 'ignoring', 'decorating', 'postponing'),
      blank('accurate', 'optional', 'historical', 'decorative'),
      blank('reduced', 'invented', 'doubled', 'delayed'),
      blank('reject', 'demand', 'finance', 'announce'),
      blank('pursue', 'avoid', 'copy', 'forbid'),
    ],
  },
  {
    id: 'rw-fill-blanks-05',
    type: 'rw-fill-blanks',
    difficulty: 2,
    passage:
      'Urban heat islands occur when cities become noticeably warmer than the rural areas around them. The main cause is the large proportion of surfaces such as asphalt, concrete and dark roofing that absorb sunlight during the day and {{0}} it slowly after sunset. A lack of vegetation makes matters worse, because plants cool the air by releasing water vapour. In summer, the temperature difference between a city centre and its surrounding countryside can {{1}} five degrees Celsius, which places a heavy burden on elderly residents and people with existing medical conditions. Planners have therefore begun to {{2}} a range of solutions. Pale roof coatings reflect more sunlight, while planting trees along streets provides shade and {{3}} evaporation. Some cities have even created green roofs covered with soil and plants. Although such measures require upfront investment, studies suggest that they pay for themselves by lowering energy bills and {{4}} health costs.',
    blanks: [
      blank('release', 'collect', 'forbid', 'borrow'),
      blank('exceed', 'avoid', 'inspect', 'deserve'),
      blank('adopt', 'resign', 'overlook', 'compose'),
      blank('encourages', 'prevents', 'neglects', 'resembles'),
      blank('cutting', 'expecting', 'forgetting', 'admiring'),
    ],
  },
  {
    id: 'rw-fill-blanks-06',
    type: 'rw-fill-blanks',
    difficulty: 3,
    passage:
      'The concept of opportunity cost lies at the heart of economic reasoning. Because resources such as time, money and labour are finite, choosing one option inevitably means {{0}} another. The true cost of any decision is therefore not only the money spent but also the value of the best alternative that was forgone. A student who spends a year on a full-time degree, for instance, pays tuition fees and also gives up the salary that could have been earned during that period. Economists argue that people frequently {{1}} this hidden dimension, focusing instead on visible expenses. The same principle applies to governments. A decision to build a new stadium may appear {{2}} when the construction budget is considered in isolation, but its real cost includes the hospitals or schools that the funds might otherwise have financed. Recognising opportunity cost does not {{3}} the correct choice automatically; it simply ensures that the trade-offs are {{4}} before a commitment is made.',
    blanks: [
      blank('sacrificing', 'acquiring', 'celebrating', 'documenting'),
      blank('overlook', 'exaggerate', 'announce', 'celebrate'),
      blank('affordable', 'hazardous', 'invisible', 'theoretical'),
      blank('guarantee', 'conceal', 'prohibit', 'illustrate'),
      blank('examined', 'abolished', 'concealed', 'rewarded'),
    ],
  },
  {
    id: 'rw-fill-blanks-07',
    type: 'rw-fill-blanks',
    difficulty: 3,
    passage:
      'Archaeologists have long debated why the great Bronze Age civilisations of the eastern Mediterranean declined within a few decades of one another. No single explanation has proved {{0}}. Evidence from lake sediments points to a prolonged drought that would have reduced harvests and strained the palace economies that depended on stored grain. At the same time, written records describe raiders attacking coastal towns, although it is unclear whether they were a cause of the collapse or one of its {{1}}. Some scholars favour a systems perspective, arguing that the trading networks which had made these societies prosperous also made them {{2}} to shocks, since a failure in one region quickly spread to others. According to this view, the collapse was less a sudden catastrophe than the result of several pressures that {{3}} one another. Whatever the true sequence of events, the episode remains a striking reminder that complex societies can {{4}} with surprising speed once their interconnections begin to fail.',
    blanks: [
      blank('convincing', 'ordinary', 'wasteful', 'tolerable'),
      blank('consequences', 'ancestors', 'rewards', 'predictions'),
      blank('susceptible', 'indifferent', 'resistant', 'grateful'),
      blank('reinforced', 'ignored', 'prevented', 'replaced'),
      blank('unravel', 'flourish', 'relocate', 'negotiate'),
    ],
  },
  {
    id: 'rw-fill-blanks-08',
    type: 'rw-fill-blanks',
    difficulty: 3,
    passage:
      'Machine translation has improved dramatically over the past decade, yet professional translators remain in demand. Modern systems learn from enormous collections of existing texts and can now produce fluent sentences that were unimaginable twenty years ago. However, fluency should not be {{0}} with accuracy. A system may render a sentence beautifully while quietly altering its meaning, and such errors are hard to detect for readers who do not know the original language. Legal contracts, medical instructions and literary works all demand a level of precision and cultural {{1}} that current software cannot reliably deliver. Many translators have responded by {{2}} the technology into their daily routines, using it to produce a rough draft that they then revise carefully. This arrangement can raise productivity, but it also changes the nature of the work, shifting the translator from author to editor. Some professionals worry that falling rates of pay will {{3}} the quality of the final product, while others see an opportunity to {{4}} more complex and rewarding projects.',
    blanks: [
      blank('confused', 'combined', 'celebrated', 'compared'),
      blank('sensitivity', 'immunity', 'ambition', 'estimation'),
      blank('incorporating', 'abandoning', 'prohibiting', 'inventing'),
      blank('undermine', 'enhance', 'publicise', 'reproduce'),
      blank('undertake', 'postpone', 'withdraw', 'dismiss'),
    ],
  },
]
