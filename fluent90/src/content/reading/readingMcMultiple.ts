import type { ReadingMultiple } from '../schema'

export const readingMcMultiple: ReadingMultiple[] = [
  {
    id: 'reading-mc-multiple-01',
    type: 'reading-mc-multiple',
    difficulty: 1,
    passage:
      'Urban agriculture has attracted growing attention as cities search for ways to improve food security. Rooftop gardens, community plots and indoor vertical farms all bring production closer to consumers, shortening the distance that fresh produce must travel. Shorter supply chains can reduce the fuel used in transport and allow vegetables to be harvested when ripe rather than picked early to survive a long journey. Urban farms also create opportunities for education, as schoolchildren can see how food is grown. However, the approach has limits. Land in city centres is expensive, and growing crops indoors requires large amounts of electricity for lighting. For these reasons, most analysts believe that urban farming will supplement, rather than replace, conventional agriculture, with its greatest contribution being fresh leafy vegetables and herbs rather than staple crops such as wheat or rice.',
    prompt: 'According to the passage, which of the following are benefits of urban agriculture?',
    options: [
      'Produce can be harvested when it is ripe',
      'Transport distances for food are reduced',
      'Land costs in city centres are lowered',
      'Schoolchildren can learn how food is grown',
      'It will soon replace conventional farming',
      'It removes the need for electricity',
    ],
    answers: [0, 1, 3],
  },
  {
    id: 'reading-mc-multiple-02',
    type: 'reading-mc-multiple',
    difficulty: 2,
    passage:
      'The Silk Road was not a single road but a shifting network of trade routes linking China with the Mediterranean world. Merchants rarely travelled its entire length. Instead, goods passed through the hands of many intermediaries, each adding a profit before selling to the next. Silk was the most celebrated commodity, but caravans also carried spices, glassware, precious metals and horses. Ideas moved alongside goods: Buddhism spread from India into Central and East Asia along these routes, and technologies such as papermaking gradually travelled westward. Historians caution against imagining a constant stream of traffic, since political instability and harsh weather often closed sections for years at a time. The network declined as maritime routes became cheaper and safer, but its influence on the cultures it connected endured long after the caravans disappeared.',
    prompt: 'Which of the following statements about the Silk Road are supported by the passage?',
    options: [
      'Goods usually changed hands several times between origin and destination',
      'Most merchants travelled the whole route from China to the Mediterranean',
      'Religious beliefs and technologies were transmitted along the routes',
      'Sea routes eventually became a more attractive alternative',
      'Traffic along the network was constant throughout its history',
      'Silk was the only commodity that was traded',
    ],
    answers: [0, 2, 3],
  },
  {
    id: 'reading-mc-multiple-03',
    type: 'reading-mc-multiple',
    difficulty: 2,
    passage:
      'Microplastics, fragments smaller than five millimetres, have been detected in oceans, rivers, soil and even drinking water. Some originate from the breakdown of larger items such as bottles and fishing nets, while others are manufactured at that size, for example the tiny beads once added to cosmetics. A major source that surprises many people is clothing: synthetic fabrics release thousands of fibres every time they are washed, and most treatment plants cannot filter them all. Marine animals mistake the particles for food, and researchers have found them in the digestive systems of species ranging from plankton to whales. The consequences for human health remain uncertain, as studies have so far produced conflicting results. Scientists therefore stress that the most effective response is prevention, through better product design and improved waste management, because removing particles from the environment once they have dispersed is practically impossible.',
    prompt: 'Which of the following does the passage identify as sources of microplastics?',
    options: [
      'Larger plastic items that gradually break down',
      'Particles deliberately manufactured at very small sizes',
      'Fibres released from washing synthetic clothing',
      'Digestive waste produced by whales',
      'Filters used in water treatment plants',
      'Bottles that have been properly recycled',
    ],
    answers: [0, 1, 2],
  },
  {
    id: 'reading-mc-multiple-04',
    type: 'reading-mc-multiple',
    difficulty: 3,
    passage:
      'Behavioural economists have challenged the traditional assumption that people make decisions by rationally weighing costs and benefits. Their experiments reveal systematic biases. Loss aversion, for instance, describes the tendency to feel the pain of losing a sum of money more strongly than the pleasure of gaining the same amount. The anchoring effect shows that an irrelevant number, such as an initial asking price, can strongly influence what people consider reasonable. Governments have begun to apply these findings through so-called nudges, which alter the way choices are presented without forbidding any option. Enrolling workers automatically in a pension scheme, with the freedom to withdraw, has substantially raised savings rates in several countries. Sceptics object that nudges can be manipulative and that officials are themselves subject to the same biases, but supporters reply that every choice is presented in some way, so neutrality is impossible.',
    prompt: 'Which of the following are described in the passage as findings or applications of behavioural economics?',
    options: [
      'People tend to feel losses more strongly than equal gains',
      'Irrelevant numbers can shape judgements of a fair price',
      'Automatic enrolment can increase pension savings',
      'People always weigh costs and benefits rationally',
      'Nudges prohibit citizens from choosing certain options',
      'Officials are immune from the biases found in ordinary people',
    ],
    answers: [0, 1, 2],
  },
  {
    id: 'reading-mc-multiple-05',
    type: 'reading-mc-multiple',
    difficulty: 3,
    passage:
      'Antarctica holds roughly ninety percent of the planet\'s ice, and its behaviour has major implications for sea level. The continent\'s ice sheets are not melting uniformly. In the west, warm ocean water is flowing beneath floating ice shelves and thinning them from below, which allows glaciers behind them to move faster towards the sea. In the east, by contrast, the ice sheet has been more stable, and in some areas increased snowfall has caused local thickening. This variation makes forecasting difficult. Researchers combine satellite measurements of ice height with gravity data that reveal changes in mass, yet the records are still short compared with the timescales over which ice sheets respond. Most projections therefore include wide margins of uncertainty, although nearly all agree that a continued rise in sea level is unavoidable, with the speed depending largely on future greenhouse gas emissions.',
    prompt: 'According to the passage, which of the following statements are true?',
    options: [
      'Warm water is thinning floating ice shelves in West Antarctica',
      'Some parts of East Antarctica have gained ice through snowfall',
      'Satellite and gravity data are both used to track ice changes',
      'The entire continent is melting at the same rate',
      'Long observational records make forecasts highly precise',
      'Future sea level rise is expected to be independent of emissions',
    ],
    answers: [0, 1, 2],
  },
]
