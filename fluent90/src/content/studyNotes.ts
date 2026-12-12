import type { QuestionTypeId } from '../domain/types'

/**
 * Study notes for each question type. Original wording. Timings, lengths and
 * scoring traits come from Pearson's public "test format" and "scoring" pages
 * (checked 2026-12-12); anything we could not confirm there is left out.
 */
export type StudyLink = { label: string; url: string }
export type StudyNote = {
  tests: string
  timing?: string
  scoring: string[]
  method: string[]
  mistakes: string[]
  example: { questionId: string; walkthrough: string }
  links: StudyLink[]
}

const SPEAKING_WRITING: StudyLink = {
  label: 'Pearson: Speaking and Writing test format',
  url: 'https://www.pearsonpte.com/pte-academic/test-format/speaking-writing/',
}
const READING: StudyLink = {
  label: 'Pearson: Reading test format',
  url: 'https://www.pearsonpte.com/pte-academic/test-format/reading/',
}
const LISTENING: StudyLink = {
  label: 'Pearson: Listening test format',
  url: 'https://www.pearsonpte.com/pte-academic/test-format/listening/',
}
const SCORING: StudyLink = {
  label: 'Pearson: How PTE Academic is scored',
  url: 'https://www.pearsonpte.com/pte-academic/scoring/',
}

const SPOKEN_TRAITS = 'Scored on content, pronunciation and oral fluency.'

export const STUDY_NOTES: Record<QuestionTypeId, StudyNote> = {
  'read-aloud': {
    tests: 'Reading a short academic text out loud clearly, at a natural pace, with every word in place.',
    timing: 'A text of up to 60 words. You get 30 to 40 seconds to prepare, then you read it aloud.',
    scoring: [SPOKEN_TRAITS, 'Words you miss out, add or change lower the content score.'],
    method: [
      'Use the preparation time to read the text silently once, for meaning.',
      'Mark mentally where each sentence breaks into phrases, usually at commas and before linking words.',
      'Start speaking within a second or two of the beep.',
      'Read phrase by phrase at a steady speed, stressing the key words in each phrase.',
      'If you stumble, carry on from the next word; do not go back and repeat.',
    ],
    mistakes: [
      'Reading too fast and running words together.',
      'Long pauses or restarting a sentence after a slip.',
      'Flat, word-by-word reading with no phrasing.',
    ],
    example: {
      questionId: 'read-aloud-01',
      walkthrough:
        'Read the passage silently first and split it into phrases: "Many desert plants survive / long dry seasons / by storing water / in thick leaves or stems." Then read it aloud phrase by phrase, stressing the content words (desert, survive, storing, water) and keeping an even pace through to the end.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'repeat-sentence': {
    tests: 'Holding a short spoken sentence in memory and saying it back exactly.',
    timing: 'A recording of 3 to 9 seconds. You have about 15 seconds to repeat it.',
    scoring: [SPOKEN_TRAITS, 'Partial credit: the more words you repeat in the right order, the higher the content score.'],
    method: [
      'Listen for meaning, not single words: picture what the sentence says.',
      'Notice how it splits into two or three chunks.',
      'Start speaking straight after the beep, while the sentence is fresh.',
      'Copy the speaker\'s rhythm and intonation as closely as you can.',
      'If you lose a word, keep going smoothly rather than stopping.',
    ],
    mistakes: [
      'Waiting too long before speaking and forgetting the end.',
      'Stopping dead when one word is missing.',
      'Changing the word order or grammar.',
    ],
    example: {
      questionId: 'repeat-sentence-01',
      walkthrough:
        'Play the sentence and listen for its two or three chunks. As soon as the beep sounds, say the chunks back in the same order and with the same rhythm. If one word slips, fill the gap with natural speech and finish the sentence fluently.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'describe-image': {
    tests: 'Describing a graph, chart, map, diagram or picture in an organised, fluent way.',
    timing: 'You get 25 seconds to study the image, then 40 seconds to speak.',
    scoring: [SPOKEN_TRAITS, 'Partial credit applies: describe the main features and what they show.'],
    method: [
      'In the preparation time, find the title, the main trend or biggest feature, and one or two details.',
      'Open with one sentence saying what the image shows.',
      'Describe the main feature, then two supporting details with numbers or labels.',
      'Finish with a short conclusion or comparison.',
      'Keep speaking steadily until you have covered these points; avoid long silences.',
    ],
    mistakes: [
      'Listing every number instead of picking the key ones.',
      'Stopping early and leaving a long silence.',
      'Rushing so much that pronunciation suffers.',
    ],
    example: {
      questionId: 'describe-image-01',
      walkthrough:
        'Look at the image and note its title, its most striking feature and two details. Speak in four moves: what the image shows, the main feature, two details with figures or labels, and a one-line conclusion. That covers the content in about 35 seconds at a calm pace.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'retell-lecture': {
    tests: 'Listening to part of a lecture and retelling its main points in your own words.',
    timing: 'A recording of up to 90 seconds. You get 10 seconds to prepare and 40 seconds to speak.',
    scoring: [SPOKEN_TRAITS, 'Partial credit applies: cover the topic, the key points and how they connect.'],
    method: [
      'While listening, note the topic and three or four key words, not full sentences.',
      'Use the preparation time to put your notes in order.',
      'Start with the topic: "The lecture was about...".',
      'Give the main points with linking words such as "first", "also" and "as a result".',
      'End with the speaker\'s conclusion or main message.',
    ],
    mistakes: [
      'Trying to write down everything and missing the main idea.',
      'Retelling small examples instead of the key points.',
      'Long pauses while searching your notes.',
    ],
    example: {
      questionId: 'retell-lecture-01',
      walkthrough:
        'Listen to the lecture and jot the topic plus a few key words. In the 10 seconds, number the points in the order you heard them. Then speak: name the topic, give each point in one sentence with a linking word, and close with the main message.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'answer-short-question': {
    tests: 'Understanding a short spoken question and answering it with a word or a few words.',
    timing: 'A question of 3 to 9 seconds. You have about 10 seconds to answer.',
    scoring: ['Scored as right or wrong; there is no partial credit.'],
    method: [
      'Listen for the question word: what, who, where, how many.',
      'Answer with just the word or short phrase asked for.',
      'Speak clearly and promptly after the beep.',
    ],
    mistakes: [
      'Giving a long sentence instead of the short answer.',
      'Answering a different question because the question word was missed.',
    ],
    example: {
      questionId: 'answer-short-question-01',
      walkthrough:
        'Listen to the whole question and pick out what it asks for. Answer with only the key word or short phrase, said clearly. A single correct word earns the full mark; extra explanation adds nothing.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'summarize-group-discussion': {
    tests: 'Following a discussion between several speakers and summarising the views and conclusion.',
    timing: 'A discussion of up to 3 minutes. You get 10 seconds to prepare and 2 minutes to speak.',
    scoring: [SPOKEN_TRAITS, 'Partial credit applies: cover the topic, each speaker\'s main view and where they ended up.'],
    method: [
      'Note the topic first, then one short line per speaker.',
      'Mark where speakers agree or disagree.',
      'Start with the topic, then give each main view in turn.',
      'Use reporting phrases: "One speaker argued...", "Another disagreed because...".',
      'Finish with the outcome or conclusion of the discussion.',
    ],
    mistakes: [
      'Giving only one speaker\'s view.',
      'Repeating examples word for word instead of summarising.',
      'Stopping well before the time is used.',
    ],
    example: {
      questionId: 'summarize-group-discussion-01',
      walkthrough:
        'As you listen, write the topic and a few words for each speaker\'s position. In your answer, introduce the topic, report each view with a reporting verb, show where they agreed or disagreed, and end with what the group decided or concluded.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'respond-to-situation': {
    tests: 'Responding naturally and politely to an everyday or academic situation.',
    timing: 'A situation of up to 60 words, which you hear and read. You get 10 seconds to think and 40 seconds to speak.',
    scoring: [SPOKEN_TRAITS, 'Partial credit applies. No credit for no answer or an answer that does not fit the situation.'],
    method: [
      'Work out who you are speaking to and what you need to achieve.',
      'Open with a greeting suited to that person.',
      'State the problem or request clearly.',
      'Add a reason and a suggested solution or next step.',
      'Close politely, for example by thanking them.',
    ],
    mistakes: [
      'Describing the situation instead of speaking to the person in it.',
      'Using a tone that is too casual for a teacher or manager.',
      'Forgetting to say what you want to happen.',
    ],
    example: {
      questionId: 'respond-to-situation-01',
      walkthrough:
        'Read the situation and decide who you are talking to and what outcome you need. Speak directly to that person: greet them, explain the issue in one or two sentences, propose what you would like to happen and why, then thank them.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'summarize-written-text': {
    tests: 'Reading a passage and summarising its main points in one sentence.',
    timing: 'A passage of up to 300 words. You have 10 minutes to write your summary.',
    scoring: [
      'Scored on content, form, grammar and vocabulary.',
      'Form: one full sentence of no more than 75 words. Fewer than 5 or more than 75 words is not scored.',
    ],
    method: [
      'Find the main idea of the passage, usually in the first or last paragraph.',
      'Pick two or three supporting points.',
      'Join them into one sentence with linking words such as "while", "because" and "which".',
      'Aim for roughly 25 to 50 words so the sentence stays clear.',
      'Check there is only one full stop, then check grammar and spelling.',
    ],
    mistakes: [
      'Writing two sentences instead of one.',
      'Copying a long chunk of the passage that misses the main idea.',
      'A run-on sentence with no clear grammar.',
    ],
    example: {
      questionId: 'summarize-written-text-01',
      walkthrough:
        'Read the passage and write its main idea in a few words. Add the two strongest supporting points. Combine them into one sentence such as "Although X, Y, which means Z." Count the words, check there is one full stop, then read it back for grammar.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'write-essay': {
    tests: 'Writing a clear, well-organised argumentative essay on a given topic.',
    timing: 'You have 20 minutes to write an essay of 200 to 300 words.',
    scoring: [
      'Scored on content; development, structure and coherence; form; general linguistic range; grammar usage and mechanics; vocabulary range; and spelling.',
      'Partial credit applies. Under 120 or over 380 words scores zero for form.',
    ],
    method: [
      'Spend two minutes deciding your position and two reasons.',
      'Introduction: restate the topic and give your position.',
      'Two body paragraphs: one reason each, with an example.',
      'Conclusion: sum up your position in two sentences.',
      'Leave three minutes to check spelling, grammar and word count.',
    ],
    mistakes: [
      'Going off topic or not answering every part of the prompt.',
      'One long block of text with no paragraphs.',
      'Running short of time and leaving no conclusion.',
    ],
    example: {
      questionId: 'write-essay-01',
      walkthrough:
        'Read the prompt and underline what it asks. Decide your view and two reasons. Write a short introduction, a body paragraph per reason with a concrete example, and a two-sentence conclusion. Aim for about 250 words, then check the count and proofread.',
    },
    links: [SPEAKING_WRITING, SCORING],
  },
  'rw-fill-blanks': {
    tests: 'Choosing the right word for each gap in a passage, using meaning and grammar.',
    timing: 'A passage of up to 200 words, with a drop-down list of options for each gap.',
    scoring: ['Partial credit: one point for each gap filled correctly.'],
    method: [
      'Read the whole passage once quickly for its topic.',
      'For each gap, decide what kind of word fits: noun, verb, adjective or linking word.',
      'Check the words around the gap for collocations and grammar clues.',
      'Choose, then reread the full sentence to make sure it sounds right.',
    ],
    mistakes: [
      'Choosing a word that fits the meaning but not the grammar.',
      'Ignoring fixed phrases such as "depend on" or "in addition to".',
    ],
    example: {
      questionId: 'rw-fill-blanks-01',
      walkthrough:
        'Skim the passage to get its topic. At each gap, look at the words just before and after to decide the word class. Rule out options that break the grammar, pick the one that fits the meaning, and reread the sentence to confirm.',
    },
    links: [READING, SCORING],
  },
  'reading-mc-multiple': {
    tests: 'Reading a passage closely and choosing every option the text supports.',
    timing: 'A passage of up to 350 words, with more than one correct option.',
    scoring: ['You gain a point for each correct option and lose a point for each wrong one.'],
    method: [
      'Read the question first so you know what to look for.',
      'Read the passage and find the parts that answer it.',
      'Check each option against the text, not your own knowledge.',
      'Select only the options you are confident about.',
    ],
    mistakes: [
      'Selecting many options to be safe; wrong choices cost points.',
      'Choosing an option that is true in general but not stated in the text.',
    ],
    example: {
      questionId: 'reading-mc-multiple-01',
      walkthrough:
        'Read the question, then scan the passage for the lines it refers to. For each option, find a matching statement in the text. Tick the options with clear support and leave any you cannot prove, because a wrong tick takes a point away.',
    },
    links: [READING, SCORING],
  },
  'reorder-paragraphs': {
    tests: 'Putting jumbled sentences into a logical order using clues of cohesion.',
    timing: 'Several short pieces of text, up to 110 words in total, to drag into order.',
    scoring: ['Partial credit: a point for each correctly ordered adjacent pair. No points are taken away.'],
    method: [
      'Find the opening sentence: it introduces the topic and does not point back to anything.',
      'Look for pronouns (it, they, this) and linking words (however, then) that need an earlier sentence.',
      'Build pairs that clearly belong together.',
      'Join the pairs into a chain and read the whole text in order.',
    ],
    mistakes: [
      'Starting with a sentence that begins with "This" or "However".',
      'Ordering by topic alone and ignoring time words and pronouns.',
    ],
    example: {
      questionId: 'reorder-paragraphs-01',
      walkthrough:
        'Read all the pieces and pick the one that introduces the topic without referring back. Then look for the piece whose pronoun or linking word follows it naturally. Keep linking pairs until the chain is complete, and read it through once to check it flows.',
    },
    links: [READING, SCORING],
  },
  'reading-fill-blanks': {
    tests: 'Completing a passage by dragging the right words into the gaps.',
    timing: 'A passage of up to 80 words. There are more words in the box than gaps.',
    scoring: ['Partial credit: one point for each gap filled correctly.'],
    method: [
      'Read the passage for its general meaning.',
      'Decide what word class each gap needs.',
      'Match words from the box, starting with the gaps you are surest of.',
      'Reread the finished passage to check it makes sense.',
    ],
    mistakes: [
      'Forgetting that some words in the box are distractors.',
      'Filling gaps in order and getting stuck on a hard one.',
    ],
    example: {
      questionId: 'reading-fill-blanks-01',
      walkthrough:
        'Read the short passage once. Fill the easiest gaps first, using grammar clues around each gap. With fewer words left, the harder gaps become easier to decide. Finish by reading the passage through to make sure every sentence works.',
    },
    links: [READING, SCORING],
  },
  'reading-mc-single': {
    tests: 'Reading a passage and choosing the one best answer.',
    timing: 'A passage of up to 110 words with one correct option.',
    scoring: ['Scored as right or wrong; no points are taken away for a wrong answer.'],
    method: [
      'Read the question before the passage.',
      'Find the part of the passage that answers it.',
      'Rule out options that the text contradicts or does not mention.',
      'Choose the option that matches the text most closely.',
    ],
    mistakes: [
      'Picking an option because it repeats words from the passage.',
      'Spending too long here; it is worth one point.',
    ],
    example: {
      questionId: 'reading-mc-single-01',
      walkthrough:
        'Read the question, then read the passage looking for the lines that answer it. Cross out options that say something the text does not. Of what remains, choose the one that matches the meaning of the passage rather than its exact words.',
    },
    links: [READING, SCORING],
  },
  'summarize-spoken-text': {
    tests: 'Listening to a short lecture and writing a summary of its key points.',
    timing: 'A recording of 60 to 90 seconds. You have 10 minutes to write a summary of 50 to 70 words.',
    scoring: ['Scored on content, form, grammar, vocabulary and spelling. Partial credit applies.'],
    method: [
      'Note the topic and key words while listening.',
      'Write a first sentence that names the topic.',
      'Add two or three sentences for the main points, with linking words.',
      'Keep within 50 to 70 words.',
      'Leave time to check spelling and grammar.',
    ],
    mistakes: [
      'Going over or under the word range.',
      'Writing a list of words instead of full sentences.',
      'Misreading the topic, which can lose all content marks.',
    ],
    example: {
      questionId: 'summarize-spoken-text-01',
      walkthrough:
        'Listen and write the topic plus a few key words. Turn them into three or four sentences: the topic, the main points and the conclusion, joined with linking words. Count the words to stay between 50 and 70, then check spelling.',
    },
    links: [LISTENING, SCORING],
  },
  'listening-mc-multiple': {
    tests: 'Listening to a recording and choosing every option it supports.',
    timing: 'A recording of 80 to 120 seconds, with more than one correct option.',
    scoring: ['You gain a point for each correct option and lose a point for each wrong one.'],
    method: [
      'Read the question and options before the audio starts.',
      'Listen for the ideas in the options, not the exact words.',
      'Note which options you hear support for.',
      'Select only those you are sure of.',
    ],
    mistakes: [
      'Choosing every option that sounds familiar.',
      'Being misled by options that repeat words from the recording but change the meaning.',
    ],
    example: {
      questionId: 'listening-mc-multiple-01',
      walkthrough:
        'Skim the options before the audio plays. As you listen, mark each option the speaker clearly supports and cross out those they contradict. Submit only the options you are confident about, since a wrong choice costs a point.',
    },
    links: [LISTENING, SCORING],
  },
  'listening-fill-blanks': {
    tests: 'Listening to a recording and typing the missing words in a transcript.',
    timing: 'A recording of 30 to 60 seconds.',
    scoring: ['One point for each correct word, spelled correctly.'],
    method: [
      'Skim the transcript before the audio starts.',
      'Follow along with your eyes as you listen.',
      'Type the first letters of each missing word straight away.',
      'After the audio, complete the words and check spelling.',
    ],
    mistakes: [
      'Losing your place in the transcript.',
      'Misspelling a word you heard correctly.',
    ],
    example: {
      questionId: 'listening-fill-blanks-01',
      walkthrough:
        'Read the transcript before the audio begins. As you listen, follow each line and type a quick version of each missing word. When the recording ends, finish the words, then check each spelling and that the grammar of every sentence works.',
    },
    links: [LISTENING, SCORING],
  },
  'highlight-correct-summary': {
    tests: 'Listening to a recording and choosing the summary that matches it best.',
    timing: 'A recording of 30 to 90 seconds.',
    scoring: ['Scored as right or wrong; no points are taken away for a wrong answer.'],
    method: [
      'Note the main idea and two or three key points as you listen.',
      'Read each summary and compare it with your notes.',
      'Rule out summaries with wrong details or missing main points.',
      'Choose the one that covers the whole recording.',
    ],
    mistakes: [
      'Choosing a summary that is true but covers only part of the talk.',
      'Being swayed by a summary that repeats words from the recording.',
    ],
    example: {
      questionId: 'highlight-correct-summary-01',
      walkthrough:
        'Listen and note the main idea and the key points. Read the summaries one by one and cross out any that add something the speaker did not say or leave out the main point. Choose the summary that matches the recording as a whole.',
    },
    links: [LISTENING, SCORING],
  },
  'listening-mc-single': {
    tests: 'Listening to a recording and choosing the one best answer.',
    timing: 'A recording of 30 to 60 seconds.',
    scoring: ['Scored as right or wrong; no points are taken away for a wrong answer.'],
    method: [
      'Read the question before the audio starts.',
      'Listen for the part of the recording that answers it.',
      'Rule out options that the speaker does not say.',
      'Choose the closest match in meaning.',
    ],
    mistakes: [
      'Choosing an option because it repeats a word from the audio.',
      'Not reading the question first.',
    ],
    example: {
      questionId: 'listening-mc-single-01',
      walkthrough:
        'Read the question so you know what to listen for. When the speaker reaches that point, note what they actually say. Remove options that do not match, then choose the one that says the same thing in different words.',
    },
    links: [LISTENING, SCORING],
  },
  'select-missing-word': {
    tests: 'Predicting the word or phrase that completes a recording from its context.',
    timing: 'A recording of 20 to 70 seconds, with 3 to 5 options.',
    scoring: ['Scored as right or wrong; no points are taken away for a wrong answer.'],
    method: [
      'Read the options before or during the recording.',
      'Follow the speaker\'s argument and where it is heading.',
      'When the audio stops, choose the option that completes the idea logically.',
    ],
    mistakes: [
      'Choosing an option that repeats an earlier word but does not fit the ending.',
      'Losing focus near the end, where the clue matters most.',
    ],
    example: {
      questionId: 'select-missing-word-01',
      walkthrough:
        'Glance at the options, then listen for the main point the speaker is building towards. When the recording cuts off, pick the option that finishes that point naturally, both in meaning and in grammar.',
    },
    links: [LISTENING, SCORING],
  },
  'highlight-incorrect-words': {
    tests: 'Comparing a transcript with a recording and spotting the words that differ.',
    timing: 'A recording of 15 to 50 seconds.',
    scoring: ['A point for each correct word you click; a point is taken away for each wrong one.'],
    method: [
      'Put your cursor at the start of the transcript before the audio begins.',
      'Read along word by word as the speaker talks.',
      'Click a word as soon as you hear something different.',
      'Do not click words you are unsure about.',
    ],
    mistakes: [
      'Losing your place and then guessing.',
      'Clicking too many words; wrong clicks cost points.',
    ],
    example: {
      questionId: 'highlight-incorrect-words-01',
      walkthrough:
        'Follow the transcript with your eyes or the cursor as the recording plays. Each time the speaker says a different word from the one on screen, click that word immediately. Leave any word you are not sure about, because a wrong click takes a point away.',
    },
    links: [LISTENING, SCORING],
  },
  'write-from-dictation': {
    tests: 'Listening to a short sentence and typing it exactly.',
    timing: 'A recording of 3 to 5 seconds.',
    scoring: ['One point for each correct word, spelled correctly. No points are taken away.'],
    method: [
      'Listen to the whole sentence once, focusing on meaning.',
      'Type it straight away while it is fresh.',
      'Check grammar: plurals, verb endings and small words like "the" and "of".',
      'Check spelling before moving on.',
    ],
    mistakes: [
      'Missing plural -s or past-tense -ed endings.',
      'Typing a word that sounds similar but has a different spelling.',
    ],
    example: {
      questionId: 'write-from-dictation-01',
      walkthrough:
        'Listen to the sentence for its meaning, then type it at once. Reread it: does it make sense, are verb endings and plurals right, are the small words there? Fix any spelling, since each correct word earns a point.',
    },
    links: [LISTENING, SCORING],
  },
}

export const OFFICIAL_RESOURCES: (StudyLink & { blurb: string })[] = [
  {
    label: 'Pearson free preparation',
    url: 'https://www.pearsonpte.com/preparation/free-practice',
    blurb: 'Pearson\'s free preparation hub, including Smart Prep, a short scored test and test tips. Needs a free myPTE account.',
  },
  {
    label: 'Official scored practice test',
    url: 'https://www.pearsonpte.com/pte-academic/preparation/scored-practice-test/',
    blurb: 'A full-length practice test from Pearson that ends with a score report.',
  },
  {
    label: 'Test Taker Handbook',
    url: 'https://www.pearsonpte.com/test-taker-handbook/',
    blurb: 'Pearson\'s step-by-step guide to the whole test experience, from booking to results.',
  },
  {
    label: 'Test Taker Score Guide (PDF)',
    url: 'https://www.pearsonpte.com/content/dam/ELL/pte/pearsonpte/pdfs/pte-academic-pdfs/PTE-Academic-Test-Taker-Score-Guide.pdf',
    blurb: 'How each question type is scored and how scores add up.',
  },
  {
    label: 'The Official Guide to PTE Academic',
    url: 'https://www.pearsonpte.com/pte-academic/preparation/official-guide/',
    blurb: 'Pearson\'s eBook guide with extra practice questions and videos. Paid.',
  },
]
