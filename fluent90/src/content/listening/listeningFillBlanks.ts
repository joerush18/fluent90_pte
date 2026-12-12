import type { ListeningFillBlanks } from '../schema'
import { lfib } from './helpers'

/** `[word]` marks a blank; the audio speaks the word, the transcript shows a gap. */
export const listeningFillBlanks: ListeningFillBlanks[] = [
  {
    id: 'listening-fill-blanks-01',
    type: 'listening-fill-blanks',
    difficulty: 1,
    ...lfib(
      "Forests play a major role in regulating the [climate]. Through photosynthesis, trees absorb carbon dioxide from the air and store the carbon in their wood, their roots and the surrounding [soil]. Together with other land ecosystems, the world's forests take up a large share of the carbon dioxide released by human activity each year. However, this service is not [guaranteed]. When forests are cleared or burnt, much of the stored carbon returns to the [atmosphere]. Drought and rising temperatures can also weaken trees, making them more [vulnerable] to pests and fire. In some regions, forests that once absorbed carbon have begun to release more than they take in. Protecting existing forests is therefore considered at least as important as planting new ones, because young trees need decades to store [significant] amounts of carbon.",
    ),
  },
  {
    id: 'listening-fill-blanks-02',
    type: 'listening-fill-blanks',
    difficulty: 1,
    ...lfib(
      'For several decades, many manufacturers followed a strategy known as just-in-time production. Instead of keeping large [stocks] of parts in warehouses, they ordered components to arrive shortly before they were needed. This reduced storage [costs] and meant that less money was tied up in unused materials. The approach worked well while global [shipping] was cheap and reliable. However, it also made companies [dependent] on every link in a long chain of suppliers. When a single factory closed, or a major port was disrupted, production lines elsewhere could stop within days. Recent shortages of microchips showed how quickly such problems can spread. As a result, some firms are now holding larger [reserves] of critical parts and buying them from several [regions] rather than just one.',
    ),
  },
  {
    id: 'listening-fill-blanks-03',
    type: 'listening-fill-blanks',
    difficulty: 2,
    ...lfib(
      'In the eighteen-forties, a doctor working at a large hospital in Vienna noticed something [puzzling]. Women who gave birth on a ward staffed by doctors and medical students were far more likely to die of fever than those on a ward run by [midwives]. After ruling out several explanations, he concluded that doctors were carrying something from the [autopsy] room to their patients. When he required staff to wash their hands in a chlorine solution, the death rate fell [dramatically]. Yet many of his colleagues rejected his ideas, partly because there was no accepted [theory] to explain them. It was only decades later, when scientists showed that germs cause disease, that washing hands between patients became standard medical [practice].',
    ),
  },
  {
    id: 'listening-fill-blanks-04',
    type: 'listening-fill-blanks',
    difficulty: 2,
    ...lfib(
      'Satellite navigation systems rely on a surprisingly simple [principle]. Each satellite continuously broadcasts a signal that includes the exact time it was sent. A receiver on the ground, such as the one in your phone, compares this with the time the signal [arrives]. Because radio signals travel at a known speed, the delay reveals how far away the satellite is. By combining the distances to at least four satellites, the receiver can calculate its [position] in three dimensions. The whole system depends on extremely [accurate] clocks. An error of just one millionth of a second would place you about three hundred metres from your true [location]. For this reason, every satellite carries atomic clocks, which are adjusted to allow for tiny effects predicted by the theory of [relativity].',
    ),
  },
  {
    id: 'listening-fill-blanks-05',
    type: 'listening-fill-blanks',
    difficulty: 2,
    ...lfib(
      'Rewilding is an approach to conservation that aims to restore natural [processes] rather than manage every detail of a landscape. Instead of deciding exactly which plants should grow where, rewilding projects may reintroduce missing [species], remove barriers such as small dams, and then allow nature to take its course. One well-known example is the return of beavers to parts of Europe. By building their own dams, beavers create [wetlands] that store water, reduce flooding downstream and provide [habitat] for insects, fish and birds. Not everyone welcomes these changes. Farmers sometimes worry about flooded fields or [damage] to trees, so successful projects usually involve local communities from the start and offer [compensation] where problems occur.',
    ),
  },
  {
    id: 'listening-fill-blanks-06',
    type: 'listening-fill-blanks',
    difficulty: 3,
    ...lfib(
      'The Silk Road was not a single road but a [network] of overland and sea routes connecting China with Central Asia, the Middle East and Europe. Although it is named after silk, many other goods were [exchanged] along it, including spices, paper, glass and horses. Few traders ever travelled the entire distance. Instead, goods passed through many hands, with each [merchant] covering only one section of the journey. Perhaps more important than the goods themselves was the movement of ideas. Religions, scientific knowledge and artistic [techniques] spread along these routes, as did new crops and farming methods. Unfortunately, so did disease. Historians believe that the plague which devastated Europe in the fourteenth century travelled partly along the same trade [routes].',
    ),
  },
  {
    id: 'listening-fill-blanks-07',
    type: 'listening-fill-blanks',
    difficulty: 3,
    ...lfib(
      'Why is the sky blue? Sunlight looks white, but it is actually a [mixture] of all the colours of the rainbow, each with a different wavelength. As sunlight passes through the atmosphere, it meets gas [molecules], which scatter some of the light in all directions. Shorter wavelengths, at the blue end of the spectrum, are scattered much more [strongly] than the longer red wavelengths. As a result, blue light reaches our eyes from every part of the sky. At sunrise and sunset, light has to travel through a much [thicker] layer of air before it reaches us. By then, most of the blue has been scattered away, leaving the warm reds and oranges that make the sky so [spectacular] at those times of day.',
    ),
  },
  {
    id: 'listening-fill-blanks-08',
    type: 'listening-fill-blanks',
    difficulty: 3,
    ...lfib(
      'Shops often set prices just below a round number, such as nine dollars ninety-nine rather than ten dollars. Research suggests that this works because shoppers read from left to right and pay most [attention] to the first digit, so the price feels closer to nine than to ten. Another common technique is known as [anchoring]. When a customer first sees an expensive item, other products seem more [reasonable] by comparison, even if they are still quite costly. Restaurants sometimes place one very expensive dish at the top of a menu for exactly this reason. These effects are not limited to [careless] shoppers. Experiments show that even people who know about the techniques are still [influenced] by them, although usually to a smaller degree.',
    ),
  },
]
