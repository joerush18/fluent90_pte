import type { SelectMissingWord } from '../schema'

/** Each script stops just before the missing words; the options complete it. */
export const selectMissingWord: SelectMissingWord[] = [
  {
    id: 'select-missing-word-01',
    type: 'select-missing-word',
    difficulty: 1,
    audio: {
      script:
        'Every autumn, billions of birds migrate from northern breeding grounds to warmer regions for the winter. Many of them cannot complete the journey in a single flight. Instead, they stop at particular wetlands, coastlines and forests along the way, where they rest and feed intensively, sometimes almost doubling their body weight in a matter of days. These stopover sites work rather like service stations on a motorway. The problem is that many of them are disappearing. Coastal mudflats, for example, have been drained for farming, ports and housing, and some of the most important sites have shrunk by more than half in recent decades. A bird can be fully protected in the country where it breeds and in the country where it spends the winter, yet its population can still decline if the places in between are lost. In other words, protecting migratory birds requires cooperation between all the countries along their',
    },
    options: ['breeding seasons', 'migration routes', 'winter diets', 'coastal farms'],
    answer: 1,
  },
  {
    id: 'select-missing-word-02',
    type: 'select-missing-word',
    difficulty: 1,
    audio: {
      script:
        'Inflation is sometimes described as a hidden tax on savers. Suppose you keep one thousand dollars in a savings account that pays two per cent interest a year. At the end of the year you have one thousand and twenty dollars, so in a simple sense you are richer. But if prices across the economy have risen by four per cent over the same period, the goods and services that cost one thousand dollars at the start of the year now cost one thousand and forty. Your twenty dollars of interest has not kept up. Economists distinguish between the nominal interest rate, which is the figure your bank advertises, and the real interest rate, which is the nominal rate minus inflation. In this example, the nominal rate is two per cent, but the real rate is minus two per cent. So although the number in your account has gone up, your purchasing power has actually',
    },
    options: ['increased', 'stayed the same', 'fallen', 'doubled'],
    answer: 2,
  },
  {
    id: 'select-missing-word-03',
    type: 'select-missing-word',
    difficulty: 2,
    audio: {
      script:
        'The arrangement of letters on most English-language keyboards, known as QWERTY after the first six letters on the top row, dates back to typewriters of the eighteen-seventies. A popular story says the layout was designed to slow typists down, but historians now think it was mainly intended to stop the metal arms of early typewriters from jamming when neighbouring keys were pressed in quick succession. Since then, many alternative layouts have been proposed, and some tests suggest they allow faster typing with less finger movement. Yet none has replaced QWERTY. The reason is not that the original design is best. It is that millions of people had already learnt to type on it, training courses taught it, and manufacturers had no reason to produce keyboards that few people could use. Economists use this case as a classic example of path dependence: the idea that an early choice can persist long after',
    },
    options: [
      'typewriters became more expensive',
      'it was first proposed by economists',
      'faster layouts were banned',
      'its original reasons have disappeared',
    ],
    answer: 3,
  },
  {
    id: 'select-missing-word-04',
    type: 'select-missing-word',
    difficulty: 2,
    audio: {
      script:
        'Antibiotics have saved millions of lives since they became widely available in the nineteen-forties, but their effectiveness is under threat. Whenever an antibiotic is used, the bacteria that happen to be most resistant to it are more likely to survive and multiply. Over time, resistant strains become more common, and infections that were once easy to treat become difficult or even impossible to cure. Part of the problem is overuse. Antibiotics are sometimes prescribed for viral infections such as colds, where they have no effect at all, and in some countries they are given routinely to farm animals to promote growth. Another part of the problem is that very few new antibiotics are being developed, because they are expensive to research and are meant to be used sparingly, which makes them less profitable than other medicines. Unless both issues are addressed, doctors warn that routine operations could once again become',
    },
    options: ['highly dangerous', 'much cheaper', 'completely unnecessary', 'more profitable'],
    answer: 0,
  },
  {
    id: 'select-missing-word-05',
    type: 'select-missing-word',
    difficulty: 3,
    audio: {
      script:
        'Linguists estimate that around seven thousand languages are spoken in the world today, but they are very unevenly distributed. A small number of major languages are used by the great majority of the global population, while thousands are spoken by communities of a few hundred or a few thousand people. Many of these smaller languages are no longer being learnt by children, often because parents believe that a national or international language will offer their children better opportunities. When a language is not passed on to the next generation, it usually disappears within a lifetime, along with the knowledge it holds about local plants, history and ways of seeing the world. Some communities have reversed this trend through language nests, where young children spend time with fluent elders, and through school programmes taught in the local language. These efforts show that a language in decline is not necessarily',
    },
    options: ['difficult to learn', 'spoken by children', 'a national language', 'recorded in writing', 'beyond saving'],
    answer: 4,
  },
]
