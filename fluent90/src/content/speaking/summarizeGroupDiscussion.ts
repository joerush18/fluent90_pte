import type { SummarizeGroupDiscussion } from '../schema'

type Turn = { speaker: number; text: string }
const talk = (...lines: [number, string][]): { dialogue: Turn[] } => ({
  dialogue: lines.map(([speaker, text]) => ({ speaker, text })),
})

/** Summarize Group Discussion: three students talk for about 90-120 seconds. */
export const summarizeGroupDiscussion: SummarizeGroupDiscussion[] = [
  {
    id: 'summarize-group-discussion-01',
    type: 'summarize-group-discussion',
    difficulty: 1,
    audio: talk(
      [1, "So, the university wants to replace the printed timetable with an app only. What do you both think?"],
      [2, "I'm mostly in favour. An app can send notifications when a room changes or a lecture is cancelled, which a printed sheet obviously can't do. Last term I walked across campus twice to a cancelled class."],
      [1, "And it would save a lot of paper. The university prints thousands of timetables every term, and many of them are out of date within a few weeks because rooms change so often."],
      [3, "That's a fair point, but not everyone has a reliable phone. Some students have older devices, and the app might not even run on them. If the paper version disappears completely, those students could miss important information."],
      [1, "I agree with both of you, actually. Maybe the answer is to keep a simple printed version on noticeboards and in the library, while making the app the main source."],
      [2, "That sounds sensible. And the app should also work on a normal web page, so you don't need to install anything."],
      [3, "Yes, a web version would solve most of my concerns. I'd also want the university to ask students for feedback after the first semester, so any problems can be fixed quickly, rather than waiting until the end of the year."],
      [1, "Great. So we support the app, but with a printed backup, a web version and a feedback survey."],
    ),
    keyPoints: [
      'The group discussed replacing the printed timetable with an app.',
      'One student supported the app because notifications show room changes and cancellations.',
      'Another worried that students with older or no phones could miss information.',
      'They agreed on the app with a printed backup, a web version and a feedback survey.',
    ],
    modelAnswer:
      'The three students discussed the university plan to replace the printed timetable with an app. One student supported the idea because the app can send notifications about room changes and cancelled lectures. Another was concerned that students with older or unreliable phones might miss important information if paper copies disappeared. In the end, they agreed to support the app as the main source, but with a printed backup on noticeboards, a web version that needs no installation, and a feedback survey after the first semester.',
  },
  {
    id: 'summarize-group-discussion-02',
    type: 'summarize-group-discussion',
    difficulty: 2,
    audio: talk(
      [1, "For our group project on transport, I suggest we focus on whether the city should make buses free. What do you think?"],
      [2, "It's a good topic. Several cities have tried it, and bus use usually rises quite a lot. It also helps people on low incomes, because transport is a big part of their budget."],
      [3, "But someone still has to pay. If tickets are free, the money comes from local taxes. And some studies show that many new passengers were people who used to walk or cycle, not drivers. So traffic doesn't always fall."],
      [1, "That's interesting. I read about one city where bus use doubled after fares were removed, but the buses became so crowded at peak times that the council had to buy more vehicles, which increased the cost even further."],
      [2, "That's true, although even then, it might improve access to jobs and services for people who couldn't afford the fare."],
      [1, "Maybe our project could compare two options: completely free buses, and much cheaper fares targeted at students, older people and those on low incomes."],
      [3, "I like that. Targeted discounts would cost less, and we could look at whether they still reduce car use."],
      [2, "OK, so we'll collect data from two or three cities for each option and compare the cost, passenger numbers and effect on traffic."],
      [1, "Perfect. Let's divide the cities between us and meet again on Monday."],
    ),
    keyPoints: [
      'The group considered whether the city should make buses free.',
      'Free buses raise passenger numbers and help people on low incomes.',
      'They cost taxpayers money, and many new passengers previously walked or cycled, so traffic may not fall.',
      'They decided to compare free buses with targeted discounts on cost, passengers and traffic.',
    ],
    modelAnswer:
      'The students discussed a group project on whether the city should make buses free. One speaker noted that free buses increase passenger numbers and help people on low incomes. Another pointed out that the cost falls on taxpayers and that many new passengers previously walked or cycled, so traffic does not always fall. They decided to compare completely free buses with targeted discounts, using data from several cities on cost, passenger numbers and traffic, and to meet again on Monday.',
  },
  {
    id: 'summarize-group-discussion-03',
    type: 'summarize-group-discussion',
    difficulty: 2,
    audio: talk(
      [1, "Our seminar question is whether homework should be banned in primary schools. I've read that for young children, homework has very little effect on test results."],
      [2, "That matches what I've seen. In primary school, the research suggests a small benefit at best, and it can cause stress and arguments at home. Children also need time to play and rest."],
      [3, "I'd be careful about a complete ban, though. Short reading at home seems to be helpful, and it gives parents a chance to see what their child is learning. Not all homework is the same."],
      [2, "That's a good distinction. I remember my younger brother spending an hour every evening on maths worksheets, and he ended up hating the subject. Reading a story with my parents, on the other hand, was something he actually enjoyed."],
      [1, "So perhaps the issue is the type and amount of homework, rather than homework itself."],
      [2, "Yes. Long worksheets every night are probably not useful, but ten or fifteen minutes of reading might be."],
      [3, "There's also the question of fairness. Some children have a quiet place to work and parents who can help, and others don't. Homework can widen that gap."],
      [1, "Then schools could offer a homework club after lessons for children who need support at home. So our position is: no ban, but short, mainly reading-based homework with support available at school for anyone who needs it."],
    ),
    keyPoints: [
      'The question was whether homework should be banned in primary schools.',
      'Research shows little benefit for young children, and homework can cause stress and reduce play time.',
      'Short reading at home may help and keeps parents involved, but homework can be unfair to children without support.',
      'They concluded there should be no ban, but short reading-based homework and an after-school homework club.',
    ],
    modelAnswer:
      'The group discussed whether homework should be banned in primary schools. Two speakers noted that research shows little benefit for young children and that homework can cause stress and reduce time for play. However, another argued that short reading at home is useful and keeps parents involved, though homework can be unfair to children without a quiet place to work or help at home. They concluded that there should be no ban, but homework should be short and mainly reading, with an after-school homework club for support.',
  },
  {
    id: 'summarize-group-discussion-04',
    type: 'summarize-group-discussion',
    difficulty: 3,
    audio: talk(
      [1, "The student union has asked us whether the campus cafes should stop selling drinks in single-use cups. Where do we stand?"],
      [2, "I think it's overdue. Thousands of cups are thrown away every week, and most can't be recycled because of the plastic lining. Several universities have already switched to reusable cups without major problems."],
      [3, "I support the goal, but we need to think about cost and convenience. Reusable cups have to be bought, and visitors to campus won't have one. If we simply ban paper cups, some people might buy their coffee elsewhere."],
      [1, "And the cafes are run by the union, so a fall in sales would mean less money for student clubs and services. We have to be careful not to create a different problem while solving this one."],
      [2, "One solution is a deposit scheme. You pay a small deposit for a reusable cup, and you get it back when you return the cup to any cafe on campus."],
      [1, "And the cafes could offer a discount to anyone who brings their own cup. That rewards good behaviour instead of only punishing people."],
      [3, "That would reassure me. I'd also suggest starting with a trial in one cafe, so we can measure how many cups are saved and whether sales fall."],
      [1, "Agreed. So we recommend a trial deposit scheme in one cafe, plus a discount for own cups, before any campus-wide change."],
    ),
    keyPoints: [
      'The topic was whether campus cafes should stop selling drinks in single-use cups.',
      'Many cups are thrown away and most cannot be recycled because of their plastic lining.',
      'Concerns were cost, convenience for visitors and the risk of lost sales.',
      'They recommended a trial deposit scheme in one cafe plus a discount for people with their own cups.',
    ],
    modelAnswer:
      'The students discussed whether campus cafes should stop using single-use cups. One argued that thousands of cups are thrown away weekly and most cannot be recycled because of their plastic lining. Another supported the aim but worried about cost, visitors without reusable cups and the risk that sales would fall. They suggested a deposit scheme for reusable cups and a discount for people who bring their own, and recommended trialling this in one cafe before any campus-wide change.',
  },
  {
    id: 'summarize-group-discussion-05',
    type: 'summarize-group-discussion',
    difficulty: 3,
    audio: talk(
      [1, "We need to decide how to use artificial intelligence tools in our research methods course. The lecturer said we can propose our own guidelines."],
      [2, "I think they're useful for routine tasks, like checking grammar or suggesting how to organise a literature review. Banning them completely seems unrealistic, since most of us will probably use them at work anyway after we graduate."],
      [3, "I agree they're useful, but they also make mistakes. I've seen them invent references that don't exist. If students rely on them without checking, the quality of our research could drop."],
      [2, "That's happened to me too. I asked a tool to summarise an article, and the summary sounded convincing, but when I read the original, two of the main findings had been reported the wrong way round."],
      [1, "So any guideline should require us to check every source ourselves."],
      [2, "Yes, and to be transparent. We could add a short note to each assignment explaining which tools we used and for what."],
      [3, "That's reasonable. I'd add that the analysis and conclusions must be our own work. Using a tool to tidy the writing is different from letting it do the thinking."],
      [1, "OK. So our proposal is: tools are allowed for support tasks, every source must be checked, use must be declared, and the core analysis has to be ours."],
      [2, "Sounds good. I'll write it up tonight and share it with you both before the next class."],
    ),
    keyPoints: [
      'The group was writing guidelines for using AI tools in a research methods course.',
      'AI tools help with routine tasks such as grammar and organisation, and a ban seems unrealistic.',
      'The tools make mistakes, such as inventing references, so sources must be checked.',
      'They proposed allowing support use, declaring tool use, and keeping analysis and conclusions the students’ own.',
    ],
    modelAnswer:
      'The group discussed guidelines for using artificial intelligence tools in their research methods course. One student argued that the tools are useful for routine tasks such as grammar and organising a literature review, and that a ban would be unrealistic. Another warned that the tools make mistakes, including inventing references. They agreed to propose that tools may be used for support tasks, every source must be checked, any use must be declared in a short note, and the analysis and conclusions must be the students’ own work.',
  },
]
