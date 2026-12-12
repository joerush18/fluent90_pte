import type { SummarizeSpokenText } from '../schema'

/** Lectures for Summarize Spoken Text. Each has a 50-70 word model summary. */
export const summarizeSpokenText: SummarizeSpokenText[] = [
  {
    id: 'summarize-spoken-text-01',
    type: 'summarize-spoken-text',
    difficulty: 1,
    audio: {
      script:
        "Today I want to talk about the community of microorganisms living in the human digestive system, which scientists call the gut microbiome. Each of us carries trillions of bacteria, along with viruses and fungi, and the number of microbial cells is roughly similar to the number of human cells in the body. For a long time, bacteria were seen mainly as a cause of disease. We now know that most gut microbes are harmless and many are actively helpful. They break down types of fibre that our own enzymes cannot digest, producing compounds that nourish the cells lining the gut. They help to train the immune system early in life, and they compete with harmful bacteria, making it harder for those bacteria to cause an infection. So what shapes the microbiome? Diet is one of the most important factors. People who eat a wide variety of plant foods tend to have a more diverse microbial community, and diversity is generally associated with better health. Antibiotics, on the other hand, can sharply reduce diversity, and some species may take months to recover after a course of treatment. Researchers are also investigating links between the microbiome and conditions such as obesity, diabetes and even mood. However, I'd urge some caution here. Many of these studies show associations rather than cause and effect, and a lot of the early findings come from experiments on mice. So while the microbiome is clearly important, claims that a particular product will transform your health should be treated with scepticism.",
    },
    keyPoints: [
      'The gut microbiome is made up of trillions of microorganisms, most of which are harmless or helpful.',
      'Gut microbes digest fibre, help train the immune system and protect against harmful bacteria.',
      'A varied, plant-rich diet increases microbial diversity, while antibiotics reduce it.',
      'Links with obesity, diabetes and mood are mostly associations, so health claims need caution.',
    ],
    modelAnswer:
      "The lecturer explains that the gut microbiome consists of trillions of microorganisms, most of which are harmless or helpful, since they digest fibre, train the immune system and block harmful bacteria. A varied plant-based diet increases microbial diversity, whereas antibiotics reduce it. However, links with obesity, diabetes and mood are mainly associations, so bold health claims should be treated with caution.",
  },
  {
    id: 'summarize-spoken-text-02',
    type: 'summarize-spoken-text',
    difficulty: 2,
    audio: {
      script:
        "Whenever a new wave of automation arrives, there are predictions that machines will leave large numbers of people without work. These fears are not new. In the early nineteenth century, textile workers in England smashed mechanical looms because they believed the machines would destroy their livelihoods. And in the short term, many of them were right: particular jobs did disappear, and the people who held them often struggled. Yet over the following century, total employment grew rather than shrank. Economists explain this in several ways. Automation makes goods cheaper, so people buy more of them and spend the savings on other things, which creates demand for new kinds of work. Machines also tend to take over specific tasks rather than whole jobs, so many occupations change instead of vanishing. Bank cash machines are a good example: they reduced the number of staff needed in each branch, but banks opened more branches, and employees spent more time advising customers. Does this mean we have nothing to worry about today? Not necessarily. The benefits of automation have rarely been shared evenly. Workers whose skills are replaced can face long periods of lower pay, and new jobs may appear in different places or require different qualifications. Artificial intelligence may also affect a wider range of tasks, including office and professional work, than earlier technologies did. For these reasons, many economists argue that the key question is not whether there will be jobs in the future, but how societies support people through the transition, especially through retraining and education.",
    },
    keyPoints: [
      'Fears that automation will cause mass unemployment are long-standing, for example among nineteenth-century textile workers.',
      'Historically, total employment grew because cheaper goods created new demand and machines replaced tasks rather than whole jobs.',
      'The benefits are uneven: displaced workers may face lower pay, and new jobs may need different skills or locations.',
      'The main challenge is supporting workers through the transition, especially with retraining and education.',
    ],
    modelAnswer:
      "The speaker argues that fears of automation causing mass unemployment are not new, as nineteenth-century textile workers showed. Historically, total employment grew because cheaper goods created new demand and machines replaced tasks rather than whole jobs. However, the benefits are shared unevenly, and displaced workers may need new skills, so the main challenge is supporting people through retraining and education.",
  },
  {
    id: 'summarize-spoken-text-03',
    type: 'summarize-spoken-text',
    difficulty: 2,
    audio: {
      script:
        "In recent years, a number of long-term studies have reported large declines in insect populations. One study of nature reserves in Germany, for instance, found that the total mass of flying insects caught in traps had fallen by more than seventy per cent over about twenty-seven years. Findings like these have attracted a great deal of attention, and for good reason. Insects pollinate a large proportion of the world's crops and wild plants, they break down dead material and recycle nutrients into the soil, and they are a vital source of food for birds, fish and many other animals. A serious decline could therefore affect entire ecosystems as well as food production. Researchers have identified several likely causes, which often act together. The most important is probably the loss of habitat, as meadows, hedgerows and wetlands are converted to intensive farmland or built over. Pesticides are another factor, since some kill insects directly while herbicides remove the wild plants they feed on. Climate change and light pollution also play a part. It is important to add, however, that the picture is not uniform. Some species are increasing, and good long-term data exist for only a few regions, mostly in Europe and North America. That uncertainty is a reason to collect better data, not to delay action. Many of the measures that would help insects, such as leaving field margins unsprayed and restoring wildflower habitats, are relatively cheap and bring other benefits too.",
    },
    keyPoints: [
      'Long-term studies, such as one in Germany, have recorded large declines in insect numbers.',
      'Insects matter for pollination, nutrient recycling and as food for other animals, so declines affect ecosystems and food production.',
      'Main causes include habitat loss, pesticides and herbicides, climate change and light pollution.',
      'Data are patchy and trends vary, but this calls for better monitoring and low-cost action now, not delay.',
    ],
    modelAnswer:
      "The lecture reports that long-term studies, such as one in Germany, have found steep declines in insect populations. This matters because insects pollinate crops, recycle nutrients and feed birds and other animals. The main causes are habitat loss, pesticides, climate change and light pollution. Although data are limited and trends vary, the speaker argues for better monitoring and cheap protective action now.",
  },
  {
    id: 'summarize-spoken-text-04',
    type: 'summarize-spoken-text',
    difficulty: 3,
    audio: {
      script:
        "The history of vaccination begins with smallpox, one of the deadliest diseases humans have ever faced. For centuries, people in parts of Asia and Africa practised a technique called variolation, in which material from a mild smallpox case was deliberately introduced into a healthy person. This usually caused a less severe illness and lifelong protection, although it carried a real risk of death and could spread the disease to others. In the seventeen-nineties, an English country doctor tested a popular observation: that milkmaids who had caught cowpox, a mild disease from cattle, seemed to be protected against smallpox. He showed that infecting people with cowpox gave protection without the dangers of variolation. The word vaccine itself comes from the Latin word for cow. Over the following century and a half, the method spread around the world, although progress was uneven and there was considerable public opposition at times. The decisive step came in the twentieth century, when the World Health Organization led a global campaign that combined mass vaccination with careful surveillance. Rather than trying to vaccinate everyone, teams tracked down each new case and vaccinated the people around it, which stopped outbreaks from spreading. In 1980, smallpox was officially declared eradicated, the first human disease ever to be eliminated in this way. The lesson for today is that eradication requires not only an effective vaccine but also international cooperation, reliable information about where a disease is, and the trust of local communities.",
    },
    keyPoints: [
      'Before vaccines, variolation gave protection against smallpox but was risky.',
      'In the 1790s, an English doctor showed that infection with cowpox protected against smallpox; the word vaccine comes from the Latin for cow.',
      'A WHO campaign combining vaccination with surveillance and targeted vaccination around cases eradicated smallpox by 1980.',
      'Eradication depends on international cooperation, good information and community trust as well as a vaccine.',
    ],
    modelAnswer:
      "The lecturer traces vaccination back to variolation, a risky early method of protecting people against smallpox. In the 1790s, an English doctor showed that cowpox infection gave safer protection, which is why the word vaccine comes from the Latin for cow. A WHO campaign combining vaccination with surveillance eradicated smallpox in 1980, showing that cooperation, information and community trust are essential.",
  },
  {
    id: 'summarize-spoken-text-05',
    type: 'summarize-spoken-text',
    difficulty: 3,
    audio: {
      script:
        "Tourism is one of the largest industries in the world, and for many cities and regions it is an essential source of income and employment. But in recent years a new term has entered public debate: overtourism. It describes the situation in which the number of visitors to a place becomes so high that it damages the experience of residents and, eventually, of the visitors themselves. Several well-known destinations have seen protests by local people. Their complaints are fairly consistent. Short-term holiday rentals have reduced the supply of housing and pushed up rents, so that people who work in a city can no longer afford to live in it. Shops serving residents are replaced by souvenir stores, and narrow streets and public transport become uncomfortably crowded. In natural sites, large numbers of visitors can erode paths, disturb wildlife and create waste. It is worth noting, though, that the problem is highly concentrated. Most tourism takes place in a relatively small number of famous locations, often at the same times of year, while many other places would welcome more visitors. This suggests that the solution is not simply to reduce tourism, but to manage it. Some cities now limit the number of holiday rentals or charge a tourist tax, using the money for local services. Others promote less famous neighbourhoods and encourage travel outside peak seasons. The aim is to keep the economic benefits of tourism while making sure that places remain liveable for the people who call them home.",
    },
    keyPoints: [
      'Tourism brings income and jobs, but overtourism occurs when visitor numbers harm residents and visitors.',
      'Problems include rising rents from short-term rentals, loss of local shops, crowding and damage to natural sites.',
      'Overtourism is concentrated in a few famous places and peak seasons, while other places want more visitors.',
      'Solutions focus on management, such as limiting rentals, tourist taxes and spreading visitors across places and seasons.',
    ],
    modelAnswer:
      "The speaker explains that tourism provides income and jobs, but overtourism occurs when visitor numbers harm residents and visitors alike. Problems include rising rents from short-term rentals, the loss of local shops, crowding and damage to natural sites. Since the issue is concentrated in a few famous places and seasons, the solution is better management, such as rental limits, tourist taxes and spreading visitors out.",
  },
]
