import type { ListeningSingle } from '../schema'

export const listeningMcSingle: ListeningSingle[] = [
  {
    id: 'listening-mc-single-01',
    type: 'listening-mc-single',
    difficulty: 1,
    audio: {
      script:
        'Cities are usually warmer than the countryside around them, a pattern known as the urban heat island. Concrete, brick and asphalt absorb heat during the day and release it slowly at night, so city temperatures can remain several degrees higher after sunset. Many local councils now plant street trees to tackle the problem. Trees help in two ways. Their canopies shade roads and buildings, preventing surfaces from heating up in the first place, and they release water vapour through their leaves, which cools the surrounding air. Studies in several cities have found that a street with a continuous tree canopy can be several degrees cooler on a summer afternoon than a nearby street with no trees. However, the benefits depend on where the trees are planted. A single tree in a large car park makes little difference. The cooling effect is strongest when trees form connected corridors along streets and through whole neighbourhoods.',
    },
    prompt: 'According to the speaker, when are street trees most effective at cooling a city?',
    options: [
      'When they are planted individually in large car parks',
      'When they form connected corridors through neighbourhoods',
      'When they are watered heavily at night',
      'When they are planted next to concrete buildings',
    ],
    answers: [1],
  },
  {
    id: 'listening-mc-single-02',
    type: 'listening-mc-single',
    difficulty: 1,
    audio: {
      dialogue: [
        { speaker: 1, text: 'Hi, I need a book for my history essay, but the catalogue says both copies are on loan.' },
        {
          speaker: 2,
          text: "Let me check. Yes, both are out, and the first one isn't due back for three weeks. When is your essay due?",
        },
        { speaker: 1, text: 'In ten days.' },
        {
          speaker: 2,
          text: "Then placing a hold probably won't help in time. But this title is also available as an e-book in our digital collection. You can read it online with your student login, and you can download up to fifty pages as a file.",
        },
        { speaker: 1, text: 'Oh, that is great. I only really need two chapters.' },
        {
          speaker: 2,
          text: 'Then that should be fine. If the chapters come to more than fifty pages altogether, you can also request a scan from another library, but that usually takes about a week.',
        },
        { speaker: 1, text: "I'll try the e-book first. Thanks for your help." },
      ],
    },
    prompt: 'What will the student most likely do next?',
    options: [
      'Place a hold on one of the printed copies',
      'Ask the lecturer for an extension on the essay',
      "Read the book through the library's digital collection",
      'Request a scanned chapter from another library',
    ],
    answers: [2],
  },
  {
    id: 'listening-mc-single-03',
    type: 'listening-mc-single',
    difficulty: 2,
    audio: {
      script:
        'In 2018, the United Kingdom introduced a levy on soft drinks with a high sugar content. What made the policy unusual was its design. Rather than simply raising prices for consumers, it gave manufacturers a reason to change their products. Drinks with more than five grams of sugar per hundred millilitres paid a lower rate, those above eight grams paid a higher rate, and drinks below five grams paid nothing at all. The levy was announced two years before it came into force, and during that period many companies reformulated their drinks, reducing the sugar so that they would fall into a lower band or avoid the charge completely. As a result, the total amount of sugar sold in soft drinks fell considerably, even though the volume of drinks sold hardly changed. The levy raised less money than originally forecast, but from a public health perspective, economists argue that this was a sign of success rather than failure.',
    },
    prompt: 'Why does the speaker regard the lower-than-expected revenue from the levy as a success?',
    options: [
      'The government no longer needed the extra money.',
      'It showed that manufacturers had reduced the sugar in their drinks.',
      'Consumers stopped buying soft drinks altogether.',
      'The levy was withdrawn soon after it was introduced.',
    ],
    answers: [1],
  },
  {
    id: 'listening-mc-single-04',
    type: 'listening-mc-single',
    difficulty: 2,
    audio: {
      dialogue: [
        { speaker: 1, text: 'So we need to decide who presents which section on Thursday.' },
        {
          speaker: 2,
          text: "I'm happy to do the introduction and the background on water use in farming, since I wrote most of that part.",
        },
        {
          speaker: 3,
          text: "Then I'll take the case study on drip irrigation. I've got the photos from the field visit, and I can explain how the system works.",
        },
        {
          speaker: 1,
          text: 'That leaves me with the recommendations and the conclusion. But the lecturer said we have only twelve minutes in total, and when we rehearsed yesterday we took nearly eighteen.',
        },
        { speaker: 2, text: 'The background section was the longest. I could cut the history and keep only the current figures.' },
        { speaker: 3, text: "And I'll remove some of the photos. We don't need ten of them; three or four will make the point." },
        { speaker: 1, text: "Good. Let's run through it again tomorrow at lunchtime and time it properly." },
      ],
    },
    prompt: 'What is the main problem the group needs to solve?',
    options: [
      'They have not yet chosen a topic for the presentation.',
      'Their presentation is too long for the time allowed.',
      'One member has not finished the case study.',
      'They have no photographs from the field visit.',
    ],
    answers: [1],
  },
  {
    id: 'listening-mc-single-05',
    type: 'listening-mc-single',
    difficulty: 3,
    audio: {
      script:
        "People often ask why we always see the same face of the Moon. It is not because the Moon does not rotate. In fact, it spins on its axis about once every twenty-seven days, which is exactly the time it takes to complete one orbit of the Earth. Because the two periods match, the same side stays turned towards us. This situation is called tidal locking. Over a very long period, the Earth's gravity stretched the Moon slightly, creating bulges, and the pull on those bulges gradually slowed the Moon's spin until it matched its orbit. Tidal locking is common in the solar system; most of the large moons of Jupiter and Saturn are locked to their planets in the same way. It's also worth correcting another popular idea. The far side of the Moon is not permanently dark. It receives just as much sunlight as the near side; we simply never see it from Earth.",
    },
    prompt: 'Why do we always see the same side of the Moon?',
    options: [
      'The Moon does not rotate on its axis.',
      'The Moon rotates once in the same time that it takes to orbit the Earth.',
      'The far side of the Moon never receives any sunlight.',
      "Jupiter's gravity holds the Moon in a fixed position.",
    ],
    answers: [1],
  },
]
