import type { ListeningMultiple } from '../schema'

export const listeningMcMultiple: ListeningMultiple[] = [
  {
    id: 'listening-mc-multiple-01',
    type: 'listening-mc-multiple',
    difficulty: 1,
    audio: {
      script:
        'Coral reefs cover less than one per cent of the ocean floor, yet they support roughly a quarter of all known marine species. The corals themselves are animals, but they depend on tiny algae that live inside their tissues. These algae photosynthesise and pass most of the sugars they produce to the coral, which is why healthy reefs can thrive in clear, nutrient-poor tropical water. The partnership, however, is sensitive to temperature. When the sea stays only one or two degrees above its usual summer maximum for several weeks, the corals expel the algae, lose their colour and turn white. This is what we call bleaching. A bleached coral is not dead; if temperatures fall quickly enough, the algae can return and the coral recovers. But if the heat persists, the coral starves. Repeated bleaching events, now occurring every few years rather than every few decades, leave reefs little time to recover between episodes, and that is the real concern for marine biologists today.',
    },
    prompt: 'According to the speaker, which of the following statements about coral bleaching are true?',
    options: [
      'It happens when corals expel the algae living in their tissues.',
      'It is caused mainly by high levels of nutrients in the water.',
      'A bleached coral can recover if temperatures drop soon enough.',
      'It is triggered by water a few degrees colder than normal.',
      'Bleaching events now happen more frequently than in the past.',
      'Bleached corals are killed immediately by the loss of their algae.',
    ],
    answers: [0, 2, 4],
  },
  {
    id: 'listening-mc-multiple-02',
    type: 'listening-mc-multiple',
    difficulty: 1,
    audio: {
      dialogue: [
        { speaker: 1, text: 'So, how is the survey for your transport project coming along?' },
        {
          speaker: 2,
          text: 'Slowly, to be honest. I planned to hand out paper questionnaires at the train station, but most commuters were in too much of a hurry to stop.',
        },
        { speaker: 1, text: "That's a common problem. Have you thought about an online version instead?" },
        {
          speaker: 2,
          text: "I have, but I'm worried it would only reach people who already use the internet a lot. Older passengers might be left out.",
        },
        {
          speaker: 1,
          text: "That's a fair point about sampling. One option is to combine the two: keep a short paper form for people who prefer it, and add a link for everyone else.",
        },
        {
          speaker: 2,
          text: 'That makes sense. I could also cut the questionnaire down. At the moment it has thirty questions, and it takes almost fifteen minutes to finish.',
        },
        {
          speaker: 1,
          text: 'Fifteen minutes is far too long for people on their way to work. Aim for something that can be completed in under five, and try it out on a few classmates before you collect any real data.',
        },
        { speaker: 2, text: "Okay. I'll shorten it this week and test it on Friday." },
      ],
    },
    prompt: 'Which difficulties with collecting the survey data are mentioned in the conversation?',
    options: [
      'Commuters did not have time to stop and complete the questionnaire.',
      'An online version might not reach some older passengers.',
      'The questions were written in confusing language.',
      'The questionnaire took too long to complete.',
      'The station staff refused permission to hand out the forms.',
      'Some of the completed questionnaires were lost.',
    ],
    answers: [0, 1, 3],
  },
  {
    id: 'listening-mc-multiple-03',
    type: 'listening-mc-multiple',
    difficulty: 2,
    audio: {
      script:
        'In the middle of the fifteenth century, a goldsmith in the German city of Mainz developed a printing press that used movable metal type. The idea of printing itself was not new. Woodblock printing had been used in East Asia for centuries, and movable type made of clay, and later of metal, had already been developed there. What made the European press so influential was its combination of durable metal letters, an oil-based ink that stuck to them, and a screw press adapted from those used to make wine. Within fifty years, printing shops had opened in more than two hundred towns across Europe, and millions of books were in circulation. Prices fell sharply, and texts that had once been copied by hand in monasteries became affordable for people outside the church. Historians also point out that printing helped to standardise spelling and grammar, because printers wanted a single version of a text that could be sold across a wide region.',
    },
    prompt: 'According to the lecture, which of the following were effects of the printing press in Europe?',
    options: [
      'Books became much cheaper.',
      'Monasteries gained control of book production.',
      'Spelling and grammar became more standardised.',
      'Woodblock printing spread to East Asia.',
      'Copying books by hand became more common.',
      'Wine production declined as presses were converted.',
    ],
    answers: [0, 2],
  },
  {
    id: 'listening-mc-multiple-04',
    type: 'listening-mc-multiple',
    difficulty: 2,
    audio: {
      dialogue: [
        {
          speaker: 1,
          text: "Today we're looking at the results of a trial in which a group of companies moved to a four-day working week with no cut in pay. What stood out to you?",
        },
        {
          speaker: 2,
          text: 'The most striking finding for me was staff well-being. Employees reported less stress and took fewer sick days, and very few of them wanted to go back to five days.',
        },
        {
          speaker: 3,
          text: "I'd agree, but the productivity figures deserve attention too. Most firms said output stayed about the same, which suggests a lot of time in a normal week isn't used very efficiently.",
        },
        { speaker: 1, text: "Were there any sectors where it didn't work so well?" },
        {
          speaker: 3,
          text: 'Yes. Businesses that need people on site at fixed hours, such as some shops and care providers, found it harder. They often had to stagger days off, which made scheduling complicated.',
        },
        {
          speaker: 2,
          text: "And we should remember that the companies chose to take part. They were probably more enthusiastic than an average employer, so we can't assume the same results everywhere.",
        },
      ],
    },
    prompt: 'Which points are made about the four-day week trial?',
    options: [
      'Employees reported lower levels of stress.',
      'Productivity fell sharply in most of the firms.',
      'Scheduling was harder for businesses that need staff at fixed times.',
      "Workers' pay was reduced to match the shorter week.",
      'The participating firms may not represent typical employers.',
      'Most employees asked to return to a five-day week.',
    ],
    answers: [0, 2, 4],
  },
  {
    id: 'listening-mc-multiple-05',
    type: 'listening-mc-multiple',
    difficulty: 3,
    audio: {
      script:
        'One of the most reliable findings in the psychology of learning is known as the spacing effect. If you study something in several shorter sessions spread over days or weeks, you will remember it for much longer than if you spend the same total time studying it in a single block. Students often prefer cramming because it feels productive: the material seems familiar at the end of a long session, and that familiarity is easily mistaken for real learning. Yet when memory is tested a week or a month later, the spaced learners almost always perform better. One explanation is that a gap between sessions allows some forgetting to happen, and the effort of retrieving the half-forgotten information strengthens the memory. Interestingly, the ideal gap depends on how long you need to remember something. For an exam in a week, reviewing after a day or two works well; for knowledge you want to keep for a year, gaps of several weeks are more effective.',
    },
    prompt: 'What does the speaker say about the spacing effect?',
    options: [
      'Spaced study leads to better long-term memory than one long session.',
      'Cramming creates a sense of familiarity that can be misleading.',
      'Spaced study requires much more total time than cramming.',
      'Forgetting between sessions should be avoided wherever possible.',
      'The best interval between sessions is always one day.',
      'Most students naturally prefer to space out their study.',
    ],
    answers: [0, 1],
  },
]
