import type { RetellLecture } from '../schema'

/** Re-tell Lecture: a 60-90 second lecture, retold in 40 seconds. */
export const retellLecture: RetellLecture[] = [
  {
    id: 'retell-lecture-01',
    type: 'retell-lecture',
    difficulty: 1,
    audio: {
      script:
        "Today I'd like to look at why honeybees matter so much to agriculture. Bees are best known for producing honey, but their most valuable work is pollination. When a bee visits a flower to collect nectar, pollen sticks to its body and is carried to the next flower, which allows the plant to produce fruit and seeds. Around a third of the food we eat, including apples, almonds and many vegetables, depends at least partly on this process. In recent years, however, beekeepers in many countries have reported large losses of colonies. Scientists point to several causes working together: certain pesticides, parasites such as the varroa mite, and the loss of wild flowers as farms become larger and more uniform. The good news is that farmers can help. Planting strips of wild flowers along the edges of fields and reducing pesticide use at flowering time have both been shown to support healthier bee populations.",
    },
    keyPoints: [
      'The most valuable work of bees is pollination, not honey.',
      'About a third of our food depends partly on pollination.',
      'Bee colonies are being lost because of pesticides, parasites and the loss of wild flowers.',
      'Farmers can help by planting wild flowers and reducing pesticide use.',
    ],
    modelAnswer:
      'The lecture explained that the most valuable work of honeybees is pollination rather than honey, and that about a third of our food, such as apples and almonds, depends partly on it. However, many colonies have been lost because of pesticides, parasites like the varroa mite and the loss of wild flowers. The speaker concluded that farmers can help by planting wild flowers and reducing pesticide use.',
  },
  {
    id: 'retell-lecture-02',
    type: 'retell-lecture',
    difficulty: 2,
    audio: {
      script:
        "Let's consider a question that puzzles many students of economics: why do people pay more for a product simply because it has a famous brand name? One explanation is that brands reduce uncertainty. When you buy a well-known brand, you have a good idea of the quality you will get, so the brand acts as a kind of promise. Companies spend heavily on advertising to build this trust, and if they sell a poor product, the damage to their reputation can be very costly. A second explanation is social. Some brands signal status, and people may buy them partly to show others their taste or wealth. Interestingly, studies have found that in blind tests, where consumers do not know which brand they are trying, many cannot tell the difference between expensive and cheaper products. This suggests that a large part of what we pay for is not the product itself, but the information and the image that come with it.",
    },
    keyPoints: [
      'People pay more for famous brands because brands reduce uncertainty about quality.',
      'A brand works as a promise, and companies protect their reputation through advertising.',
      'Some brands are bought to signal status or wealth.',
      'In blind tests many people cannot tell expensive and cheap products apart, so we pay for information and image.',
    ],
    modelAnswer:
      'The speaker discussed why people pay more for famous brands. First, brands reduce uncertainty about quality, acting as a promise that companies protect through advertising, because a poor product would damage their reputation. Second, some brands signal status or wealth. Finally, the speaker noted that in blind tests many consumers cannot tell expensive and cheaper products apart, suggesting that much of the price is for information and image rather than the product itself.',
  },
  {
    id: 'retell-lecture-03',
    type: 'retell-lecture',
    difficulty: 2,
    audio: {
      script:
        "This morning we're going to talk about the urban heat island effect. If you compare temperatures in a large city with those in the surrounding countryside, you'll often find the city is several degrees warmer, especially at night. There are a few reasons for this. Dark surfaces such as roads and roofs absorb sunlight during the day and release the heat slowly after sunset. Cities also have fewer trees and less open soil, so there is less evaporation to cool the air. On top of that, cars, air conditioners and factories all give off waste heat. This matters because hotter cities mean higher energy use for cooling and more health risks during heatwaves, particularly for elderly people. Fortunately, there are practical responses. Planting more trees, creating green roofs and using lighter, reflective materials for pavements and buildings can all lower local temperatures noticeably, and many cities are now including these measures in their building rules.",
    },
    keyPoints: [
      'Cities are often several degrees warmer than the countryside, especially at night.',
      'Dark surfaces absorb heat, there are fewer trees, and vehicles and machines release waste heat.',
      'Hotter cities increase energy use and health risks during heatwaves.',
      'Trees, green roofs and reflective materials can reduce urban temperatures.',
    ],
    modelAnswer:
      'The lecture was about the urban heat island effect, which makes cities several degrees warmer than the countryside, especially at night. This happens because dark roads and roofs absorb heat, cities have fewer trees to cool the air, and cars and machines release waste heat. As a result, energy use and health risks rise during heatwaves. The speaker suggested planting trees, building green roofs and using reflective materials to lower temperatures.',
  },
  {
    id: 'retell-lecture-04',
    type: 'retell-lecture',
    difficulty: 3,
    audio: {
      script:
        "In today's session I want to introduce the idea of the placebo effect. A placebo is a treatment with no active ingredient, such as a sugar pill. Remarkably, when patients believe they are receiving real medicine, a significant number report that their symptoms improve. The effect is strongest for conditions that depend on how we perceive our bodies, such as pain, nausea and tiredness. Researchers think expectation plays a central role: if we expect to feel better, the brain may release natural pain-relieving chemicals. Even the colour and price of a pill can influence how well people say it works. Because of this, new drugs are tested in trials where one group receives the real drug and another receives a placebo, and neither the patients nor the doctors know which is which. Only if the drug performs clearly better than the placebo can we be confident that it really works.",
    },
    keyPoints: [
      'A placebo has no active ingredient, yet many patients who believe it is real feel better.',
      'The effect is strongest for pain, nausea and tiredness.',
      'Expectation seems to cause it, and even the colour and price of a pill matter.',
      'New drugs must perform better than a placebo in blind trials.',
    ],
    modelAnswer:
      'The lecture introduced the placebo effect, where a treatment with no active ingredient, such as a sugar pill, still makes many patients feel better because they believe it is real. The effect is strongest for pain, nausea and tiredness, and seems to come from expectation; even the colour and price of a pill matter. For this reason, new drugs are tested in blind trials and must perform clearly better than a placebo.',
  },
  {
    id: 'retell-lecture-05',
    type: 'retell-lecture',
    difficulty: 3,
    audio: {
      script:
        "I'd like to finish today with a brief look at how languages change over time. Every living language is constantly shifting, in its sounds, its vocabulary and its grammar. New words appear to describe new technologies, while others fall out of use. Young people often lead these changes, and their innovations may spread through a whole community within a generation. Contact between languages is another powerful force. When speakers of different languages trade or live side by side, they borrow words from each other, and English, for example, has taken thousands of words from French, Latin and many other languages. People sometimes see change as a sign that a language is being damaged. Linguists, however, generally reject this view. They argue that change is natural and that no stage of a language is more correct than another; it simply reflects the needs of the people who speak it at a particular time and place.",
    },
    keyPoints: [
      'All living languages constantly change in sound, vocabulary and grammar.',
      'Young people often lead change, which can spread within a generation.',
      'Contact between languages leads to borrowing, as English did from French and Latin.',
      'Linguists see change as natural, not as damage to a language.',
    ],
    modelAnswer:
      'The speaker explained that all living languages constantly change in their sounds, vocabulary and grammar. Young people often lead these changes, which can spread through a community within a generation. Contact between languages also causes borrowing; English, for instance, has taken thousands of words from French and Latin. Although some people see change as damage, linguists regard it as natural and believe no stage of a language is more correct than another.',
  },
]
