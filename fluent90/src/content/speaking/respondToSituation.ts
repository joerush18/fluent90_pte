import type { RespondToSituation } from '../schema'

/** Respond to a Situation: an everyday campus or work situation, shown and spoken. */
export const respondToSituation: RespondToSituation[] = [
  {
    id: 'respond-to-situation-01',
    type: 'respond-to-situation',
    difficulty: 1,
    situation:
      'You borrowed a textbook from your classmate, Sam, and promised to return it today. However, you left it at home this morning, and Sam needs it for an exam tomorrow. You meet Sam in the library. Apologise and explain what you will do.',
    keyPoints: [
      'Apologise to Sam for forgetting the book.',
      'Explain that you left the book at home.',
      'Offer to bring the book to Sam this evening, before the exam.',
      'Offer extra help, such as sharing your notes.',
    ],
    modelAnswer:
      "Sam, I'm really sorry. I know I promised to return your textbook today, but I left it at home this morning. I know you need it for your exam tomorrow, so I'll go home after my last class and bring it to your place this evening, by seven at the latest. In the meantime, if it helps, you're welcome to borrow my notes on the chapters we covered. Again, I apologise for the trouble.",
  },
  {
    id: 'respond-to-situation-02',
    type: 'respond-to-situation',
    difficulty: 1,
    situation:
      'You work part-time in a cafe. Your manager has asked you to work an extra shift on Saturday, but you have already bought a ticket to travel to your sister’s wedding that weekend. Politely refuse the request and suggest a solution.',
    keyPoints: [
      'Thank the manager and politely refuse the extra shift.',
      'Explain that you are travelling to your sister’s wedding.',
      'Suggest a colleague who might cover the shift.',
      'Offer to work an extra shift another day.',
    ],
    modelAnswer:
      "Thanks for thinking of me for the extra shift. Unfortunately, I can't work on Saturday, because I'm travelling to my sister's wedding that weekend and I've already bought my ticket. I'm sorry for the short notice. Maybe Alex could cover it, as he mentioned he wanted more hours. I'd also be happy to work an extra shift next week, for example on Tuesday or Thursday, if that would help.",
  },
  {
    id: 'respond-to-situation-03',
    type: 'respond-to-situation',
    difficulty: 2,
    situation:
      'You are sharing a flat with another student. For the past week, your flatmate has played loud music late at night, and you have an important assignment due on Friday. You decide to talk to your flatmate about the problem. What would you say?',
    keyPoints: [
      'Raise the problem politely and calmly with your flatmate.',
      'Explain that the late music stops you sleeping and studying for your assignment.',
      'Ask for the music to be turned down or headphones used after a certain time.',
      'Suggest a compromise or agreement that works for both of you.',
    ],
    modelAnswer:
      "Hi, do you have a minute? I wanted to mention something. Over the past week the music has been quite loud late at night, and I'm finding it hard to sleep and to study, because I have an important assignment due on Friday. Would you mind turning it down, or using headphones, after about ten o'clock? I'm happy for you to play it during the day, of course. Maybe we can agree on quiet hours that work for both of us.",
  },
  {
    id: 'respond-to-situation-04',
    type: 'respond-to-situation',
    difficulty: 2,
    situation:
      'You ordered a laptop online for your studies. When it arrived, the screen was cracked. You call the company’s customer service line. Explain the problem and say what you would like the company to do.',
    keyPoints: [
      'Give your order details and explain that the laptop arrived with a cracked screen.',
      'Say that you need the laptop urgently for your studies.',
      'Ask for a replacement or a full refund.',
      'Ask how to return the damaged laptop and how long it will take.',
    ],
    modelAnswer:
      "Hello, I'm calling about an order I received yesterday. I ordered a laptop, but when I opened the box, the screen was cracked. I can send photos and my order number. I need the laptop urgently for my studies, so I'd like a replacement sent as soon as possible, or otherwise a full refund. Could you tell me how to return the damaged laptop, whether you will collect it, and how long the replacement will take?",
  },
  {
    id: 'respond-to-situation-05',
    type: 'respond-to-situation',
    difficulty: 3,
    situation:
      'You are leading a group project. One member of your group has missed the last two meetings and has not sent their part of the work, which is due in five days. You arrange to speak with them. What would you say?',
    keyPoints: [
      'Ask politely whether everything is all right and why they missed the meetings.',
      'Explain that the project is due in five days and the group needs their part.',
      'Agree a clear deadline for their work.',
      'Offer help or to share the work differently if they are struggling.',
    ],
    modelAnswer:
      "Thanks for meeting me. I noticed you missed our last two meetings, so I wanted to check that everything is all right. The project is due in five days, and we still need your section to finish it. Could you send your part by Wednesday evening, so we have time to put everything together? If you're struggling or have a lot on at the moment, please tell me, and we can share the work differently or help you with it.",
  },
]
