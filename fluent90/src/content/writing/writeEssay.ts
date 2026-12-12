import type { WriteEssay } from '../schema'

/** Original essay prompts in the main PTE styles, each with a 200-300 word model essay. */
export const writeEssay: WriteEssay[] = [
  {
    id: 'write-essay-01',
    type: 'write-essay',
    difficulty: 1,
    prompt:
      'Some people believe that university education should be free for every student, paid for by the government. To what extent do you agree or disagree with this opinion?',
    keyPoints: [
      'Free university education widens access for students from poorer families.',
      'Graduates benefit society and the economy, so public funding is an investment.',
      'Free education is expensive for taxpayers and may reduce quality without enough funding.',
      'A clear position, for example largely free tuition with a modest contribution from high-earning graduates.',
    ],
    modelAnswer:
      'Whether university education should be free is a question that divides governments and families alike. In my view, tuition should be largely funded by the state, although graduates who earn high salaries could reasonably contribute something later.\n\n' +
      'The strongest argument for free university education is fairness. When students must pay high fees, talented young people from poorer families are often discouraged from applying, regardless of their ability. Removing fees widens access and allows admission to depend on merit rather than wealth. Moreover, graduates benefit society as a whole: they become doctors, engineers and teachers, and they generally pay more tax over their working lives. Public funding is therefore an investment in the economy rather than simply a cost.\n\n' +
      'On the other hand, free tuition is extremely expensive for taxpayers, including many people who never attend university themselves. If governments cannot provide enough funding, universities may respond by admitting fewer students or by allowing teaching quality to decline, which would harm the very students the policy was meant to help. For example, overcrowded lecture halls and outdated facilities are common complaints in some systems with no fees.\n\n' +
      'In conclusion, I largely agree that university education should be free at the point of study, because it promotes fairness and benefits the wider economy. However, the system must be funded realistically, perhaps through a modest contribution from high-earning graduates, so that free access does not come at the expense of quality.',
  },
  {
    id: 'write-essay-02',
    type: 'write-essay',
    difficulty: 2,
    prompt:
      'Working from home has become common in many professions. Discuss the advantages and disadvantages of remote work for employees and employers.',
    keyPoints: [
      'Remote work saves commuting time and gives employees flexibility and a better work-life balance.',
      'Employers can reduce office costs and recruit from a wider area.',
      'Remote work can cause isolation and weaker communication and teamwork.',
      'The boundary between work and home life can become blurred, and supervision is harder.',
    ],
    modelAnswer:
      'Over the past few years, working from home has moved from an occasional privilege to a normal arrangement for millions of people. This change offers clear benefits for both employees and employers, but it also creates significant challenges.\n\n' +
      'For employees, the most obvious advantage is the time saved by not commuting. Instead of spending an hour or more travelling each day, workers can rest, exercise or spend time with their families, which often improves their work-life balance. Remote work also offers flexibility, allowing parents and carers to organise their day more effectively. Employers benefit as well. They can reduce spending on office space, and they are able to recruit talented staff from a much wider area rather than only from people living near the office.\n\n' +
      'However, remote work has several disadvantages. Many people feel isolated when they rarely see colleagues, and communication can become slower and less spontaneous, which may weaken teamwork and creativity. In addition, the boundary between work and home life can become blurred, so some employees find it difficult to stop working in the evening. From the employer’s perspective, supervising staff and training new recruits is considerably harder when everyone works in a different place.\n\n' +
      'In conclusion, remote work saves time and money and gives people valuable flexibility, but it can also lead to isolation and weaker collaboration. Consequently, many organisations are likely to adopt a hybrid model, combining the convenience of home working with regular days in the office.',
  },
  {
    id: 'write-essay-03',
    type: 'write-essay',
    difficulty: 2,
    prompt:
      'Some people argue that governments should invest heavily in space exploration, while others believe that this money should be spent on solving problems on Earth. Discuss both views and give your own opinion.',
    keyPoints: [
      'Space exploration produces scientific knowledge and useful technologies such as satellites.',
      'Space programmes inspire young people and support high-skilled industries.',
      'Money could instead address urgent problems on Earth such as poverty, health and climate change.',
      'A balanced opinion, for example limited space funding focused on practical benefits.',
    ],
    modelAnswer:
      'Space exploration consumes billions of dollars every year, and people disagree sharply about whether this spending is justified. While some believe it is essential for progress, others argue that the money would be better used to solve problems on Earth.\n\n' +
      'Supporters of space exploration point out that it has produced enormous scientific knowledge and many practical technologies. Satellites, for instance, now underpin weather forecasting, navigation and global communication, and research for space missions has led to improvements in materials and medical equipment. Furthermore, ambitious space programmes inspire young people to study science and engineering, which strengthens high-skilled industries.\n\n' +
      'Opponents, on the other hand, argue that it is difficult to justify such spending while millions of people still lack clean water, healthcare and education. They believe that urgent problems such as poverty and climate change deserve priority, because the benefits of solving them would be immediate and widely shared. From this perspective, sending people to distant planets seems like a luxury that only a few nations can afford.\n\n' +
      'In my opinion, both views have merit, but the choice is not as simple as it appears. Space research represents only a small share of most national budgets, and much of it directly helps life on Earth, particularly satellite monitoring of climate change. Therefore, I believe governments should continue to fund space exploration at a moderate level, while focusing on missions that deliver practical benefits and keeping the needs of their own citizens as the first priority.',
  },
  {
    id: 'write-essay-04',
    type: 'write-essay',
    difficulty: 3,
    prompt:
      'Traffic congestion is becoming a serious problem in many cities around the world. What are the main causes of this problem, and what measures could be taken to solve it?',
    keyPoints: [
      'Causes include rising car ownership and growing urban populations.',
      'Poor or unreliable public transport pushes people to drive.',
      'Solutions include investing in public transport, cycling and walking infrastructure.',
      'Congestion charges, flexible working hours and better urban planning reduce car use.',
    ],
    modelAnswer:
      'In many cities, traffic congestion wastes time, increases pollution and damages the economy. To tackle this problem effectively, it is necessary to understand its causes and then combine several practical solutions.\n\n' +
      'The main cause of congestion is the rapid growth in car ownership. As incomes rise, more households can afford a car, and urban populations continue to grow as people move to cities for work. Moreover, in many places public transport is unreliable, overcrowded or simply unavailable, so residents feel they have no choice but to drive. Poor urban planning makes the situation worse, because homes are often built far from workplaces, schools and shops, which forces people to travel long distances every day.\n\n' +
      'Several measures could reduce the problem. First, governments should invest in fast, frequent and affordable public transport, such as metro lines and dedicated bus lanes, so that it becomes an attractive alternative to driving. Second, safe cycling and walking infrastructure would encourage short journeys without a car. In addition, congestion charges, which require drivers to pay to enter busy central areas, have successfully reduced traffic in several cities. Finally, employers can help by allowing flexible working hours, which spreads journeys more evenly throughout the day.\n\n' +
      'In conclusion, congestion results mainly from rising car ownership, weak public transport and poor planning. Although no single policy can solve it, a combination of better public transport, congestion charges and smarter planning can make cities considerably easier to move around.',
  },
  {
    id: 'write-essay-05',
    type: 'write-essay',
    difficulty: 3,
    prompt:
      'Advertising aimed at children should be banned completely. Do you agree or disagree? Support your opinion with reasons and examples.',
    keyPoints: [
      'Children cannot easily recognise persuasive intent, so advertising can exploit them.',
      'Advertising promotes unhealthy food and materialism and creates pressure on parents.',
      'A complete ban is hard to enforce online and may harm children’s media funding.',
      'A clear position, such as strict limits on harmful products rather than a total ban.',
    ],
    modelAnswer:
      'Children today are exposed to advertising on television, websites, games and social media. Some people argue that all advertising aimed at children should be banned. Although I agree that strong controls are necessary, I believe a complete ban would be neither practical nor entirely desirable.\n\n' +
      'There are convincing reasons to restrict such advertising. Young children cannot easily recognise persuasive intent, so they often accept advertisements as simple facts. As a result, companies can exploit their trust to sell products they do not need. Much of this advertising also promotes unhealthy food and sugary drinks, which contributes to rising rates of childhood obesity. In addition, constant advertising encourages materialism and puts pressure on parents, who may struggle to refuse repeated requests for the latest toys.\n\n' +
      'Nevertheless, a total ban raises serious difficulties. Much modern advertising appears online, often through influencers and games, and it would be extremely difficult to enforce a complete ban across international platforms. Furthermore, advertising revenue funds a great deal of educational television and children’s media, which might disappear without it. Not all advertising is harmful either; for example, campaigns promoting books, sport or road safety can be genuinely beneficial.\n\n' +
      'In conclusion, I partly agree with the statement. Advertising for unhealthy food and similar products aimed at young children should be strictly limited or banned, and online advertising should be clearly labelled. However, a complete ban would be hard to enforce and could remove useful content, so targeted regulation is a more sensible approach.',
  },
]
