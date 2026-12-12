import type { ReadingSingle } from '../schema'

export const readingMcSingle: ReadingSingle[] = [
  {
    id: 'reading-mc-single-01',
    type: 'reading-mc-single',
    difficulty: 1,
    passage:
      'Public libraries have changed considerably over the last two decades. Once valued mainly for lending books, many now function as community centres that offer free internet access, job-search workshops, language classes and quiet places to study. Some provide equipment such as 3D printers and recording studios that individuals could not easily afford on their own. Usage figures show that although the number of books borrowed has declined in several countries, the number of people visiting has risen. Librarians argue that this reflects a shift in purpose rather than a loss of relevance: the library is increasingly a place where people gather to learn and connect, not simply a store of printed material. Critics worry that the broader role stretches limited budgets, yet surveys consistently show strong public support for these services, particularly among families and older residents.',
    prompt: 'What is the main point of the passage?',
    options: [
      'Libraries are becoming irrelevant because fewer books are borrowed',
      'Libraries have broadened their role to serve community needs',
      'Libraries should stop offering technology such as 3D printers',
      'Libraries are now used mainly by older residents',
    ],
    answers: [1],
  },
  {
    id: 'reading-mc-single-02',
    type: 'reading-mc-single',
    difficulty: 1,
    passage:
      'Volcanic eruptions can influence the climate of the entire planet. When a large volcano erupts, it ejects sulphur dioxide high into the stratosphere, where it reacts to form tiny droplets that reflect sunlight back into space. The result is a temporary cooling of the earth\'s surface. After the eruption of Mount Pinatubo in the Philippines in 1991, global temperatures fell by about half a degree Celsius over the following year. The effect did not last, because the droplets gradually settled out of the atmosphere within two or three years. Some scientists have proposed imitating this process deliberately to offset global warming, but others warn that the side effects, including disruption to rainfall patterns, are poorly understood and could be harmful.',
    prompt: 'Why did the cooling effect after the Pinatubo eruption disappear?',
    options: [
      'The volcano stopped producing sulphur dioxide',
      'The droplets reflecting sunlight settled out of the atmosphere',
      'Rainfall patterns returned to normal',
      'Scientists intervened to reverse the effect',
    ],
    answers: [1],
  },
  {
    id: 'reading-mc-single-03',
    type: 'reading-mc-single',
    difficulty: 2,
    passage:
      'For much of the twentieth century, economists measured national success almost entirely through gross domestic product, the total value of goods and services produced in a year. The figure is easy to calculate and compare, which explains its popularity. Yet it has well-known limitations. It counts the cost of cleaning up an oil spill as economic activity while ignoring the environmental damage that caused it, and it takes no account of unpaid work such as caring for children or elderly relatives. A country can also grow richer on average while most of its citizens see little improvement, if the gains go to a small group. In response, several governments now publish supplementary indicators covering health, education, environmental quality and life satisfaction. These measures do not replace gross domestic product, but they offer a fuller picture of whether growth is improving lives.',
    prompt: 'What does the author imply about gross domestic product?',
    options: [
      'It is an accurate measure of citizens\' wellbeing',
      'It should be abandoned in favour of satisfaction surveys',
      'It is useful but incomplete as a measure of progress',
      'It is too difficult to calculate for most countries',
    ],
    answers: [2],
  },
  {
    id: 'reading-mc-single-04',
    type: 'reading-mc-single',
    difficulty: 2,
    passage:
      'The discovery of penicillin is often told as a story of pure luck. In 1928, Alexander Fleming noticed that a mould had contaminated one of his bacterial cultures and that the bacteria around it had been destroyed. Although chance played a part, Fleming\'s contribution lay in recognising the significance of what most researchers would have discarded as a failed experiment. Even so, he struggled to purify the substance in useful quantities, and the work was largely set aside for a decade. It was a team in Oxford, led by Howard Florey and Ernst Chain, that developed methods for extracting and testing the drug, and the pressures of the Second World War then spurred large-scale production. The episode illustrates that major medical advances usually depend on the combined efforts of many people over many years rather than on a single moment of inspiration.',
    prompt: 'What is the author\'s conclusion about the development of penicillin?',
    options: [
      'It was achieved by Fleming alone through careful planning',
      'It resulted mostly from luck and required little further effort',
      'It was abandoned until the Second World War began',
      'It depended on observation, collaboration and sustained work by many people',
    ],
    answers: [3],
  },
  {
    id: 'reading-mc-single-05',
    type: 'reading-mc-single',
    difficulty: 3,
    passage:
      'Proponents of remote work often cite higher productivity and greater autonomy as its chief advantages, and several large surveys do show employees reporting fewer interruptions at home. However, the evidence regarding creativity and collaboration is more ambiguous. Spontaneous exchanges in corridors and canteens, which can lead to unplanned ideas, are difficult to reproduce through scheduled video calls. Newer employees may also be disadvantaged, since they learn workplace norms largely by observing colleagues. Some organisations have therefore adopted hybrid arrangements in which staff attend the office on specific days, hoping to combine the focus of home working with the benefits of face-to-face contact. Whether such compromises succeed seems to depend less on the number of days spent in the office than on whether those days are organised so that people with related tasks are present at the same time.',
    prompt: 'According to the passage, what determines whether hybrid working succeeds?',
    options: [
      'The total number of days employees spend at home',
      'Whether colleagues with related work are in the office together',
      'The quality of the video calls used by the organisation',
      'Whether new employees are excluded from office attendance',
    ],
    answers: [1],
  },
]
