import type { SummarizeWrittenText } from '../schema'

/** Original academic passages for Summarize Written Text, each with a one-sentence model summary. */
export const summarizeWrittenText: SummarizeWrittenText[] = [
  {
    id: 'summarize-written-text-01',
    type: 'summarize-written-text',
    difficulty: 1,
    passage:
      'On a hot summer afternoon, the centre of a large city can be several degrees warmer than the surrounding countryside. This phenomenon, known as the urban heat island effect, arises because cities replace vegetation and moist soil with materials such as asphalt, concrete and brick. These surfaces absorb solar energy during the day and release it slowly at night, so urban areas often cool down far less after sunset than rural ones. Tall buildings make the problem worse by trapping heat and reducing wind, while vehicles, air conditioners and industry add further warmth of their own.\n\n' +
      'The consequences are more serious than mild discomfort. Higher temperatures increase demand for electricity, much of it used for cooling, which in turn raises emissions and the risk of power cuts. More importantly, extreme heat is a significant threat to public health. During heatwaves, deaths rise sharply, particularly among elderly people, young children and those who live in poorly ventilated housing, and the warmest neighbourhoods are frequently also the poorest.\n\n' +
      'Fortunately, cities are not powerless. Planting trees provides shade and cools the air as water evaporates from leaves, and parks can lower local temperatures noticeably. Roofs and pavements painted in light colours reflect more sunlight instead of absorbing it, and green roofs covered in plants offer insulation as well as cooling. Because these measures also improve air quality and make streets more pleasant, many planners regard them as a sensible investment rather than a cost.',
    keyPoints: [
      'Cities are warmer than the countryside because asphalt, concrete and buildings absorb and trap heat.',
      'Urban heat raises electricity demand and emissions.',
      'Extreme heat threatens public health, especially for elderly, young and poorer residents.',
      'Trees, parks, reflective surfaces and green roofs can cool cities and bring other benefits.',
    ],
    modelAnswer:
      'Cities become warmer than the countryside because concrete, asphalt and buildings absorb and trap heat, which raises electricity demand and threatens public health, especially for elderly and poorer residents, but trees, parks, reflective surfaces and green roofs can cool them.',
  },
  {
    id: 'summarize-written-text-02',
    type: 'summarize-written-text',
    difficulty: 2,
    passage:
      'Most students prepare for examinations by studying intensively in the days immediately before the test. This approach, often called cramming, can produce reasonable results in the short term, which is why it remains so popular. However, more than a century of psychological research suggests that it is an inefficient way to learn. Information acquired in a single concentrated session tends to be forgotten rapidly once the examination is over.\n\n' +
      'An alternative is distributed practice, in which the same amount of study time is spread across several shorter sessions separated by intervals of days or weeks. Experiments have repeatedly shown that learners who space their study in this way remember considerably more after a delay than those who study the material in one block, even when the total time is identical. The benefit appears in laboratory tasks such as memorising word lists and in real classrooms where students learn vocabulary, mathematics or science.\n\n' +
      'Researchers have proposed several explanations. One is that returning to material after a gap forces learners to retrieve it from memory, and the effort of retrieval itself strengthens the memory. Another is that studying in different sessions links the information to a wider range of contexts, making it easier to recall later. Despite this evidence, spacing is rarely used systematically, partly because it feels less productive: when material is studied again after a gap, it seems harder, and learners mistakenly interpret that difficulty as a sign that the method is not working.',
    keyPoints: [
      'Cramming before examinations is popular but information is forgotten quickly.',
      'Distributed or spaced practice across several sessions leads to better long-term memory than one block.',
      'Spacing works because retrieval effort strengthens memory and varied contexts aid recall.',
      'Spacing is rarely used because it feels harder, which learners misread as failure.',
    ],
    modelAnswer:
      'Although cramming before examinations is popular, research shows that spaced practice across several sessions produces much better long-term memory, because retrieval effort and varied contexts strengthen recall, yet learners rarely use spacing since its difficulty feels like failure.',
  },
  {
    id: 'summarize-written-text-03',
    type: 'summarize-written-text',
    difficulty: 2,
    passage:
      'Economists have traditionally assumed that people make decisions by carefully weighing costs and benefits. Behavioural economics challenges this view by showing that choices are strongly influenced by the way options are presented. One of the most striking examples is the power of defaults, the option that applies automatically if a person does nothing.\n\n' +
      'Consider retirement savings. In many workplaces, employees used to be asked whether they wished to join a pension scheme, and a large proportion never got round to signing up, even though doing so was clearly in their interest. When some employers changed the rule so that new staff were enrolled automatically but could leave at any time, participation rose dramatically, in some cases from under half to almost everyone. Similar effects have been observed with organ donation: countries where citizens are donors unless they opt out tend to have far higher registration rates than countries where people must actively opt in.\n\n' +
      'Several factors explain why defaults matter so much. Making a decision requires time and attention, so people often postpone it indefinitely. A default may also be seen as an implicit recommendation from the organisation that chose it. Finally, people tend to prefer the status quo and dislike the feeling of giving something up. These findings have led governments to design policies, sometimes called nudges, that guide behaviour without removing freedom of choice. Critics, however, warn that the same techniques could be used to steer people towards choices that benefit companies rather than individuals.',
    keyPoints: [
      'Behavioural economics shows that choices depend on how options are presented, especially defaults.',
      'Automatic enrolment in pensions and opt-out organ donation greatly increase participation.',
      'Defaults work because of effort, implied recommendation and preference for the status quo.',
      'Governments use nudges, but critics warn they could be used against people’s interests.',
    ],
    modelAnswer:
      'Behavioural economics shows that default options strongly shape choices, as automatic pension enrolment and opt-out organ donation greatly increase participation because of effort, implied recommendation and status quo preference, so governments now use such nudges, although critics warn they could be used against people’s interests.',
  },
  {
    id: 'summarize-written-text-04',
    type: 'summarize-written-text',
    difficulty: 3,
    passage:
      'Before the middle of the fifteenth century, books in Europe were copied by hand, a slow and expensive process that kept them largely in the possession of monasteries, universities and wealthy individuals. The introduction of printing with movable metal type transformed this situation within a few decades. By the year 1500, printing presses had been established in more than two hundred European towns, and millions of books had been produced.\n\n' +
      'The most immediate effect was a dramatic fall in the cost of texts, which allowed knowledge to circulate far beyond a small elite. Scholars could now compare identical copies of a work, correct errors and build on one another’s findings, a development that historians often link to the later rise of modern science. Printing also helped to standardise languages, since printers chose particular spellings and dialects that gradually became accepted norms. At the same time, cheap pamphlets enabled religious and political ideas to spread quickly, contributing to conflicts that reshaped the continent.\n\n' +
      'Historians caution, however, against treating the press as a simple cause of these changes. Literacy rates remained low for centuries, and much of what was printed consisted of religious works, calendars and popular entertainment rather than new ideas. Authorities in many places also tried, with varying success, to control what could be published. The technology therefore created new possibilities, but how those possibilities were used depended on social, economic and political conditions that differed considerably from one region to another.',
    keyPoints: [
      'Printing with movable type spread quickly across Europe and made books far cheaper than hand copying.',
      'Cheaper texts spread knowledge, supported science through identical copies and standardised languages.',
      'Pamphlets spread religious and political ideas and contributed to conflict.',
      'Historians warn the press was not a simple cause, as literacy was low and effects depended on social and political conditions.',
    ],
    modelAnswer:
      'Printing with movable type made books far cheaper across Europe, spreading knowledge, supporting science, standardising languages and circulating religious and political ideas, although historians stress that low literacy, censorship and varying social and political conditions shaped how much it actually changed.',
  },
  {
    id: 'summarize-written-text-05',
    type: 'summarize-written-text',
    difficulty: 3,
    passage:
      'Of the roughly seven thousand languages spoken in the world today, linguists estimate that around forty per cent are endangered, meaning that they are no longer being passed reliably from parents to children. Many have only a few hundred speakers, most of them elderly. The process usually begins when a community comes into regular contact with a more powerful language used in schools, government and the economy. Parents, hoping to improve their children’s opportunities, may choose to speak the dominant language at home, and within two or three generations the original language can disappear entirely.\n\n' +
      'The loss is significant for several reasons. Each language represents a distinctive way of organising experience, and some encode detailed knowledge about local plants, animals and environments that is not recorded elsewhere. For linguists, every language provides evidence about the range of structures that human communication can take. Above all, for the communities themselves, language is closely connected to identity, history and cultural practices such as songs and storytelling.\n\n' +
      'Decline is not inevitable, however. Several revitalisation programmes have achieved notable success. In some regions, so-called language nests place young children in daily contact with fluent elderly speakers, while bilingual schooling allows pupils to learn in both the heritage language and the national one. Digital tools, including recordings, dictionaries and mobile applications, are also helping. Experts agree that such efforts succeed best when they are led by the communities concerned and supported, rather than directed, by governments.',
    keyPoints: [
      'About forty per cent of the world’s languages are endangered because they are not passed to children.',
      'Languages decline when communities shift to a dominant language for opportunities.',
      'Language loss erases cultural identity, local environmental knowledge and evidence for linguists.',
      'Revitalisation through language nests, bilingual schooling and digital tools works best when led by communities.',
    ],
    modelAnswer:
      'Around forty per cent of languages are endangered as communities shift to dominant languages, which threatens identity, local knowledge and linguistic evidence, but revitalisation through language nests, bilingual schooling and digital tools can succeed, particularly when communities lead it.',
  },
]
