# Fluent90 (PTE practice platform) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser-only PTE Academic practice platform covering all 22 question types. It has exact and basic scoring, optional free AI scoring (Ollama, Gemini, Groq), a real-exam-style mock test, and a progress dashboard, deployed as a static site.

**Architecture:**
- **Front end:** a React SPA.
- **Question content:** typed TS data files.
- **Storage:** attempts and sessions in IndexedDB.
- **Exam flow:** one shared question-flow state machine (strict for mocks, relaxed for practice) drives all 22 screens.
- **Scoring:** layered. Exact objective scorers come first, then basic heuristic scorers for writing and speaking, and then a pluggable `ScoringProvider` for AI that falls back to basic scoring.

**Tech Stack:**
- React 18, TypeScript (strict), Vite, React Router 6, Zustand
- Tailwind CSS 3
- `idb`, `zod`, Recharts
- Vitest and @testing-library/react
- Deployed on Vercel

**Spec:** `docs/superpowers/specs/2026-12-11-pte-practice-platform-design.md`

Project root: `fluent90/` inside the session folder. All paths below are relative to it.

## Global Constraints

- **Coverage:** all 22 question types. The type IDs are exactly those in Task 2's `QUESTION_TYPES`.
- **Content:** no content, branding or wording copied from APEUni, Language Academy, Pearson practice tests or prediction banks. All questions are original.
- **No-key experience:** first load with no key must work fully: no blank screens, no "add a key" wall. Scores made without AI are labelled "Basic scoring".
- **API keys:**
  - Keys are stored only in localStorage under `fluent90.settings`.
  - Keys are never committed, logged, or sent anywhere except the selected provider's endpoint.
- **Timings:** follow Task 2's `TIMINGS` table in both modes. Practice mode may replay audio, skip prep and re-record. Mock mode may not.
- **Pearson branding:** none, including in the mock exam shell.
- **Score labels:** scores are shown as estimates ("Estimated score"), never as official.
- **Mock test bank:** at least RS 12, ASQ 12, RA 8, WFD 8, RWFIB 8, RFIB 8, LFIB 8, and 5 of every other type.
- **Browsers:** Chrome and Edge are fully supported. On other browsers, speaking with no provider shows a notice that it needs Chrome or an AI provider.

## Review Focus

1. **Mic missing or permission denied.** Speaking screens show a clear inline message and let the user skip. The mock mic check blocks the start with instructions. Test in Task 6.
2. **Provider failures** (bad key, Ollama CORS error, HTTP 429, malformed JSON). Retry once, then fall back to basic scoring with a visible notice. The attempt is still saved. Test in Task 11.
3. **Refresh or tab close during a mock.** The session is saved after every item. Reopening `/mock` offers "Resume test" at the next unanswered item. Test in Task 12.
4. **Messy text answers** (empty, only spaces, extra punctuation, mixed case, pasted text in Write from Dictation or fill-in-the-blanks). Normalise before scoring. Empty scores 0 without crashing. Tests in Tasks 4 and 9.
5. **No Web Speech API and no provider** (Safari, Firefox). Recording still works. The speaking score covers only form and duration, with the notice. Test in Task 10.

---

### Task 1: Scaffold, app shell, deploy config

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `index.html`, `vercel.json`, `.gitignore`, `README.md`
- Create: `src/main.tsx`, `src/App.tsx`, `src/routes.tsx`, `src/components/layout/AppShell.tsx`, `src/components/layout/ThemeToggle.tsx`, `src/styles/index.css`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces these routes:
  - `/` (home)
  - `/practice` (type picker)
  - `/practice/:typeId` (practice runner)
  - `/mock` and `/mock/:sessionId`
  - `/dashboard`
  - `/settings`
- Produces `AppShell` (sidebar plus top bar), used by every route except `/mock/:sessionId`, which renders full screen without it.

- [ ] **Step 1:** `git init fluent90`. Scaffold Vite react-ts. Add the dependencies listed in Tech Stack. Set Vitest to the `jsdom` environment.
- [ ] **Step 2:** Write the failing test `renders home and navigates to practice`. Render `<App/>` in a MemoryRouter and expect the heading "Fluent90". Click the "Practice" link and expect the heading "Choose a question type".
- [ ] **Step 3:** Run `npx vitest run src/App.test.tsx`. Expected: FAIL.
- [ ] **Step 4:** Implement the routes with placeholder pages, and `AppShell` with sidebar links (Home, Practice, Mock test, Dashboard, Settings).
  - Add a light/dark theme toggle using the Tailwind `class` strategy, saved in localStorage key `fluent90.theme`.
  - Add `vercel.json` with an SPA rewrite: `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`.
- [ ] **Step 5:** Run `npx vitest run` and `npm run build`. Expected: PASS, and the build succeeds.
- [ ] **Step 6:** Commit with the message `chore: scaffold Fluent90 app shell`.

### Task 2: Domain types, question-type registry, timings

**Files:**
- Create: `src/domain/types.ts`, `src/domain/questionTypes.ts`
- Test: `src/domain/questionTypes.test.ts`

**Interfaces:**
- Produces in `types.ts`:
  - `Section = 'speaking-writing' | 'reading' | 'listening'`
  - `Skill = 'speaking' | 'writing' | 'reading' | 'listening'`
  - `QuestionTypeId`: the union of the 22 IDs below
  - `Question`: a discriminated union on `type`; each variant is defined in the content task for its section, with a shared base `{ id: string; type: QuestionTypeId; difficulty: 1|2|3 }`
  - `CriterionScore = { key: string; label: string; score: number; max: number; feedback?: string }`
  - `ScoreResult = { method: 'exact'|'basic'|'ai'; criteria: CriterionScore[]; total: number; max: number; notice?: string; modelAnswer?: string; transcript?: string }`
  - `Attempt = { id: string; questionId: string; type: QuestionTypeId; mode: 'practice'|'mock'; mockSessionId?: string; response: unknown; result: ScoreResult; provider: ProviderId; createdAt: number }`
  - `ProviderId = 'none'|'ollama'|'gemini'|'groq'`
- Produces in `questionTypes.ts`:
  - `QUESTION_TYPES: Record<QuestionTypeId, { label: string; short: string; section: Section; skills: Partial<Record<Skill, number>>; scoring: 'exact'|'writing'|'speaking' }>`
  - `TIMINGS: Record<QuestionTypeId, { prepSec?: number; responseSec?: number; sectionShared?: boolean }>`

The 22 IDs and their timings, in exam order:

| ID | Label | Prep s | Response s |
|---|---|---|---|
| `read-aloud` | Read Aloud | 35 | 40 |
| `repeat-sentence` | Repeat Sentence | 3 | 15 |
| `describe-image` | Describe Image | 25 | 40 |
| `retell-lecture` | Re-tell Lecture | 10 | 40 |
| `answer-short-question` | Answer Short Question | 3 | 10 |
| `summarize-group-discussion` | Summarize Group Discussion | 10 | 120 |
| `respond-to-situation` | Respond to a Situation | 20 | 40 |
| `summarize-written-text` | Summarize Written Text | – | 600 |
| `write-essay` | Write Essay | – | 1200 |
| `rw-fill-blanks` | Reading & Writing: Fill in the Blanks | – | shared |
| `reading-mc-multiple` | Reading: Multiple Choice, Multiple Answers | – | shared |
| `reorder-paragraphs` | Re-order Paragraphs | – | shared |
| `reading-fill-blanks` | Reading: Fill in the Blanks | – | shared |
| `reading-mc-single` | Reading: Multiple Choice, Single Answer | – | shared |
| `summarize-spoken-text` | Summarize Spoken Text | – | 600 |
| `listening-mc-multiple` | Listening: Multiple Choice, Multiple Answers | – | shared |
| `listening-fill-blanks` | Listening: Fill in the Blanks | – | shared |
| `highlight-correct-summary` | Highlight Correct Summary | – | shared |
| `listening-mc-single` | Listening: Multiple Choice, Single Answer | – | shared |
| `select-missing-word` | Select Missing Word | – | shared |
| `highlight-incorrect-words` | Highlight Incorrect Words | – | shared |
| `write-from-dictation` | Write from Dictation | – | shared |

Skill weights:
- **Integrated types:**
  - RA: speaking 1, reading 1
  - RS: speaking 1, listening 1
  - RL, SGD, ASQ: speaking 1, listening 1
  - RTS, DI: speaking 1
  - SWT: writing 1, reading 1
  - WE: writing 1
  - RWFIB: reading 1, writing 1
  - SST: writing 1, listening 1
  - LFIB: listening 1, writing 1
  - HCS: listening 1, reading 1
  - HIW: listening 1, reading 1
  - WFD: listening 1, writing 1
- **All other types:** their own section's skill only, at weight 1.

- [ ] **Step 1:** Write the failing tests:
  - `registry has exactly 22 types`: `Object.keys(QUESTION_TYPES).length === 22`.
  - `every type has timings and at least one skill`.
  - `exam order`: `Object.keys(QUESTION_TYPES)` equals the ID column above, in order.
- [ ] **Step 2:** Run `npx vitest run src/domain`. Expected: FAIL.
- [ ] **Step 3:** Implement both files from the table.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: question type registry and timings`.

### Task 3: Content model, validator, and Reading content

**Files:**
- Create: `src/content/schema.ts`, `src/content/validate.ts`, `src/content/index.ts`
- Create: `src/content/reading/{rwFillBlanks,readingMcMultiple,reorderParagraphs,readingFillBlanks,readingMcSingle}.ts`
- Create: `scripts/validate-content.ts`, plus the `npm run validate:content` script
- Test: `src/content/validate.test.ts`

**Interfaces:**
- Produces Reading question variants in `schema.ts`:
  - `RwFillBlanks { passage: string /* blanks as {{0}}..{{n}} */; blanks: { options: string[]; answer: string }[] }`
  - `ReadingMc { passage: string; prompt: string; options: string[]; answers: number[] }`. Single answer means `answers.length === 1`.
  - `ReorderParagraphs { paragraphs: { id: string; text: string }[] /* correct order */ }`. The UI shuffles.
  - `ReadingFillBlanks { passage: string; bank: string[]; answers: string[] }`
- Produces `getQuestions(type: QuestionTypeId): Question[]` and `getQuestion(id: string): Question | undefined` in `index.ts`.
- Produces `validateQuestion(q: Question): string[]`, which returns error messages (an empty array means valid).

Rules `validateQuestion` enforces:
- **IDs:** unique, formatted `<typeId>-NN`.
- **Fill-in-the-blanks:** the blank count in the passage equals the number of blanks/answers. Each answer is in its options or bank.
- **Multiple choice:** answers are valid option indices. Single answer has exactly 1, multiple has at least 2.
- **Re-order Paragraphs:** 4 or 5 paragraphs.
- **Word counts:**
  - RWFIB passage: 120–300 words
  - Reading MC passage: 110–300 words

- [ ] **Step 1:** Write the failing tests:
  - `validateQuestion rejects blank/answer count mismatch`
  - `validateQuestion rejects answer missing from options`
  - `all bundled questions are valid`: loop `getQuestions` over every type, expect `validateQuestion(q)` to equal `[]`, and expect the count ≥ the bank minimum in Global Constraints. Do this only for types that have content so far. The others are added in later tasks: keep a `CONTENT_READY` set in `index.ts` and assert on it.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the schema and validator.
- [ ] **Step 4:** Write the original Reading content: RWFIB 8, RFIB 8, and 5 each of MCM, MCS and RO. Use academic topics (science, history, business, environment, health) at mixed difficulty.
- [ ] **Step 5:** Run `npx vitest run src/content` and `npm run validate:content`. Expected: PASS.
- [ ] **Step 6:** Commit with the message `feat: content model, validator, reading content`.

### Task 4: Exact objective scoring

**Files:**
- Create: `src/scoring/objective.ts`, `src/scoring/normalize.ts`
- Test: `src/scoring/objective.test.ts`

**Interfaces:**
- Produces:
  - `normalizeWord(s: string): string` (lowercase, trim, strip leading and trailing punctuation)
  - `tokenize(s: string): string[]`
  - `scoreObjective(q: Question, response: unknown): ScoreResult`, which dispatches on `q.type`. It covers all exact types: 5 Reading types plus LMCM, LMCS, LFIB, HCS, SMW, HIW and WFD.
- Responses:
  - MC: `number[]`
  - Fill-in-the-blanks: `string[]`
  - Re-order Paragraphs: `string[]` (paragraph IDs in the user's order)
  - HIW: `number[]` (word indices)
  - WFD: `string`

Pearson's rules:
- **Single answer:** 1 or 0. This covers MCS, HCS and SMW.
- **Multiple answers:** +1 per correct option, −1 per incorrect option, minimum 0.
- **Fill-in-the-blanks:** 1 per correct blank, case-insensitive after `normalizeWord`.
- **Re-order Paragraphs:** 1 per correctly ordered adjacent pair. The maximum is n − 1.
- **HIW:** +1 per correct word, −1 per wrong selection, minimum 0.
- **WFD:** 1 per word of the target found in the response, counting multiplicity, in any order, after normalising. The maximum is the target word count.

Every result has `method: 'exact'` and one criterion with key `correct`.

- [ ] **Step 1:** Write the failing tests:
  - `mc multiple: 2 right 1 wrong → 1`
  - `mc multiple: 0 right 2 wrong → 0`
  - `reorder adjacent pairs`: the correct order is [A,C,B,D], so the correct pairs are AC, CB and BD. Assert:
    - `scoreObjective(ro, ['A','C','D','B']).total === 1`, because only AC matches.
    - `scoreObjective(ro, ['A','C','B','D']).total === 3`.
    - `scoreObjective(ro, ['A','B','C','D']).total === 0`.
  - `fill blanks ignores case and trailing punctuation`: the answer `"Rapid"` scores against `" rapid. "`.
  - `hiw: 3 correct 1 wrong → 2`
  - `wfd: "the students must submit the essay" vs "Students must submit essay the the" → 6/6`
  - `wfd extra and missing words: "students submit essays" vs target "the students must submit the essay" → 2/6`
  - `empty or whitespace response → 0 without throwing`, for every exact type.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: exact objective scoring`.

### Task 5: Local storage layer

**Files:**
- Create: `src/storage/db.ts`, `src/storage/attempts.ts`, `src/storage/mockSessions.ts`, `src/storage/backup.ts`, `src/storage/settings.ts`
- Test: `src/storage/storage.test.ts` (uses `fake-indexeddb/auto`)

**Interfaces:**
- **DB:** name `fluent90`, version 1, with stores:
  - `attempts`: key `id`, indexes `byType` and `byCreatedAt`
  - `mockSessions`: key `id`
  - `recordings`: key `attemptId`, value Blob
- **Attempts and recordings:**
  - `saveAttempt(a: Attempt): Promise<void>`
  - `listAttempts(filter?: { type?: QuestionTypeId; mode?: 'practice'|'mock' }): Promise<Attempt[]>` (newest first)
  - `saveRecording(attemptId: string, blob: Blob): Promise<void>`
  - `getRecording(attemptId: string): Promise<Blob | undefined>`
- **Mock sessions:**
  - `MockSession = { id: string; kind: 'full'|'reading'|'listening'|'speaking-writing'; itemIds: string[]; currentIndex: number; startedAt: number; finishedAt?: number; sectionDeadlines: Record<string, number> }`
  - `saveMockSession(s: MockSession)`
  - `getMockSession(id: string)`
  - `getUnfinishedMockSession(): Promise<MockSession | undefined>`
- **Backup:**
  - `exportBackup(): Promise<Blob>`, JSON `{ version: 1, attempts, mockSessions }`. Recordings are excluded and the UI says so.
  - `importBackup(file: File): Promise<{ attempts: number }>`, which merges by `id` and rejects an unknown `version`.
- **Settings:**
  - `Settings = { provider: ProviderId; geminiKey?: string; groqKey?: string; ollamaUrl: string /* default http://localhost:11434 */; ollamaModel?: string; geminiModel?: string; groqModel?: string }`
  - `loadSettings(): Settings`
  - `saveSettings(s: Settings): void`, which writes localStorage key `fluent90.settings`.

- [ ] **Step 1:** Write the failing tests:
  - `saves and lists attempts newest first`
  - `filters by type`
  - `export then import into empty db restores attempts`
  - `import rejects version 2`
  - `getUnfinishedMockSession returns the session without finishedAt`
  - `loadSettings defaults provider to none`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `idb`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: indexeddb storage and backup`.

### Task 6: Question flow engine, audio playback, recorder

**Files:**
- Create: `src/flow/useQuestionFlow.ts`, `src/audio/tts.ts`, `src/audio/useRecorder.ts`, `src/audio/silence.ts`, `src/audio/speechRecognition.ts`
- Create: `src/components/flow/{Timer.tsx,RecorderBox.tsx,AudioPlayerBox.tsx,MicNotice.tsx}`
- Test: `src/flow/useQuestionFlow.test.ts`, `src/audio/silence.test.ts`

**Interfaces:**
- **Flow hook:**
  - `FlowPhase = 'listening'|'prep'|'responding'|'submitted'`
  - `useQuestionFlow(opts: { typeId: QuestionTypeId; strict: boolean; hasAudio: boolean; onAutoSubmit: () => void }): { phase: FlowPhase; remainingSec: number; skipPrep(): void; replayAllowed: boolean; restart(): void; markAudioEnded(): void; submit(): void }`
  - Phases run listening (if `hasAudio`) → prep (if `prepSec`) → responding (if `responseSec`) → submitted.
  - When the response time runs out, it calls `onAutoSubmit`.
  - `strict` turns off `skipPrep`, `restart` and replay.
- **Speech synthesis:** `speak(text: string, opts?: { voiceIndex?: number; rate?: number }): Promise<void>` and `speakDialogue(turns: { speaker: number; text: string }[]): Promise<void>`. Both wrap `speechSynthesis`, and speakers map to distinct installed English voices.
- **Recorder:** `useRecorder(opts: { maxSec: number; stopOnSilenceSec?: number /* 3 in strict mode */ }): { state: 'idle'|'recording'|'stopped'|'error'; error?: 'no-mic'|'denied'|'unsupported'; start(): Promise<void>; stop(): void; blob?: Blob; liveTranscript: string; level: number }`
  - It uses MediaRecorder for audio, plus Web Speech API recognition at the same time when available (`speechRecognition.ts`, `isSpeechRecognitionSupported(): boolean`).
- **Silence detection:** `detectSilence(levels: number[], sampleMs: number, threshold: number, silenceSec: number): boolean` is a pure function. It's true when the trailing run of levels below the threshold lasts at least `silenceSec`.

- [ ] **Step 1:** Write the failing tests (with fake timers):
  - `relaxed RA: prep 35 → responding 40 → submitted, skipPrep jumps to responding`
  - `strict: skipPrep is a no-op and replayAllowed false`
  - `auto-submit fires once at 0`
  - `listening phase waits for markAudioEnded`
  - `detectSilence true after 3s of low levels, false if a spike occurs within the last 3s`
  - `useRecorder sets error 'denied' when getUserMedia rejects NotAllowedError`: mock `navigator.mediaDevices`. `MicNotice` renders "Microphone access is blocked" with a "Skip question" button. (Review Focus 1)
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Build `RecorderBox` with the beep at start (a short WebAudio oscillator tone), a progress bar, and the label "Recording…" or "Completed".
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: question flow engine and audio`.

### Task 7: Practice runner and Reading screens

**Files:**
- Create: `src/pages/PracticePicker.tsx`, `src/pages/PracticeRunner.tsx`, `src/components/results/ResultPanel.tsx`
- Create: `src/questions/reading/{RwFillBlanksView,ReadingMcView,ReorderParagraphsView,ReadingFillBlanksView}.tsx`, `src/questions/registry.tsx`
- Test: `src/questions/reading/reading.test.tsx`

**Interfaces:**
- Produces `QuestionViewProps<Q> = { question: Q; strict: boolean; onSubmit: (response: unknown) => void; disabled: boolean }`.
- Produces `QUESTION_VIEWS: Partial<Record<QuestionTypeId, React.ComponentType<QuestionViewProps<any>>>>`. Later tasks add entries.
- `PracticeRunner`:
  - Loads the questions for `:typeId` and shows "Question n of N" with Prev, Next and Random buttons.
  - On submit it scores (Task 4 for exact types, Task 9, 10 or 11 for the others through `scoreAttempt`, introduced in Task 9) and saves the `Attempt`.
  - It shows `ResultPanel`: the criteria table, the method badge (Exact, Basic scoring, AI · <provider>), and the correct answers or model answer.
- `PracticePicker`:
  - Groups the 22 types by section.
  - Each card shows the label, its count of questions, and the user's best and average percentage from `listAttempts`.
  - Types without content show "Coming soon" and are disabled.

- [ ] **Step 1:** Write the failing tests:
  - `RO drag/keyboard reorder then submit saves attempt with exact score`: use the up/down buttons for accessibility as well as drag.
  - `RWFIB dropdown selections produce response string[]`
  - `ResultPanel shows "Exact" badge and correct answers`
  - `picker shows 22 cards grouped in 3 sections`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Use the native HTML5 drag API with button fallbacks for Re-order Paragraphs and the drag-and-drop fill-in-the-blanks. Don't add a drag library.
- [ ] **Step 4:** Run, then check manually with `npm run dev` that every Reading type can be completed.
- [ ] **Step 5:** Commit with the message `feat: practice runner and reading screens`.

### Task 8: Listening content and objective Listening screens (first deploy)

**Files:**
- Create: `src/content/listening/{listeningMcMultiple,listeningFillBlanks,highlightCorrectSummary,listeningMcSingle,selectMissingWord,highlightIncorrectWords,writeFromDictation,summarizeSpokenText}.ts`
- Create: `src/questions/listening/{ListeningMcView,ListeningFillBlanksView,HighlightCorrectSummaryView,SelectMissingWordView,HighlightIncorrectWordsView,WriteFromDictationView}.tsx`
- Test: `src/questions/listening/listening.test.tsx`

**Interfaces:**
- Every listening question has `audio: { script: string } | { dialogue: { speaker: number; text: string }[] }`, played with Task 6 `speak` or `speakDialogue`.
- Variants:
  - `ListeningFillBlanks { audio; transcript: string /* {{n}} blanks */; answers: string[] }`
  - `HighlightIncorrectWords { audio; displayed: string; incorrectIndices: number[] }`. The audio script differs from `displayed` at those word indices.
  - `SelectMissingWord { audio /* script ends before the missing part */; options: string[]; answer: number }`
  - `HighlightCorrectSummary { audio; options: string[]; answer: number }`
  - `WriteFromDictation { audio; sentence: string /* 8–14 words */ }`
  - `SummarizeSpokenText { audio /* 200–300 word lecture */; keyPoints: string[] }`
  - `ListeningMc` reuses `ReadingMc` with `audio` in place of `passage`.
- Validator additions:
  - WFD 8–14 words.
  - HIW: `incorrectIndices` are inside `displayed`, and the script and displayed text have the same word count.
  - SST script 200–300 words, at least 3 key points.

- [ ] **Step 1:** Write the failing tests:
  - `WFD input then submit scores by word match`
  - `HIW clicking words toggles selection and scores +1/−1`
  - `strict mode hides the replay button`
  - Content validity for all listening files. Content goes into `CONTENT_READY`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Write the original content (WFD 8, LFIB 8, 5 each of the others) and the views. SST's view is built in Task 9.
- [ ] **Step 4:** Run the tests and `npm run validate:content`. Expected: PASS.
- [ ] **Step 5:** Deploy: `npx vercel --prod`. The owner logs in to Vercel themselves. Check that the public URL loads and a Reading and a Listening question can be completed.
- [ ] **Step 6:** Commit with the message `feat: listening content and screens`.

### Task 9: Writing content, basic writing scoring, writing screens

**Files:**
- Create: `src/content/writing/{summarizeWrittenText,writeEssay}.ts`
- Create: `src/scoring/basicWriting.ts`, `src/scoring/wordlist.ts` (a bundled list of about 50k common English words, loaded lazily), `src/scoring/scoreAttempt.ts`
- Create: `src/questions/writing/{SummarizeWrittenTextView,WriteEssayView,SummarizeSpokenTextView}.tsx`
- Test: `src/scoring/basicWriting.test.ts`

**Interfaces:**
- Produces `scoreWritingBasic(q: SummarizeWrittenText|WriteEssay|SummarizeSpokenText, text: string): ScoreResult`, with `method: 'basic'` and `notice: 'Basic scoring — add an AI provider in Settings for detailed feedback'`.
- Produces `scoreAttempt(q: Question, response: unknown, settings: Settings): Promise<ScoreResult>`, the single entry point every view uses:
  - Exact types go to Task 4.
  - Writing goes to AI if a provider is set (Task 11), otherwise to basic.
  - Speaking goes to Task 10 or 11.
- Content variants:
  - `SummarizeWrittenText { passage /* 200–300 words */; keyPoints: string[] ; modelAnswer: string }`
  - `WriteEssay { prompt: string; keyPoints: string[]; modelAnswer: string /* 200–300 words */ }`
  - `SummarizeSpokenText` gains `modelAnswer`.

Criteria and maximums (Pearson's):
- **SWT:** content 4, form 1, grammar 2, vocabulary 2.
  - Form = 1 only if it's one sentence of 5–75 words.
  - If form is 0, every other criterion is 0.
- **WE:** content 6, form 2, development & coherence 6, grammar 2, general linguistic range 6, vocabulary 2, spelling 2.
  - Form: 200–300 words → 2; 120–199 or 301–380 → 1; otherwise 0.
  - If form or content is 0, every criterion is 0.
- **SST:** content 4, form 2, grammar 2, vocabulary 2, spelling 2.
  - Form: 50–70 words → 2; 40–49 or 71–100 → 1; otherwise 0.

Basic heuristics:
- **Content:** the fraction of `keyPoints` whose keywords (with stopwords removed) appear, scaled to the maximum.
- **Spelling:** max − min(max, misspelled words not in the word list).
- **Grammar:** starts at max, −1 for no capital at the start or no final full stop, −1 for any sentence over 60 words.
- **Vocabulary and range:** from the type-token ratio. Above 0.6 gets max, 0.45–0.6 gets max/2.
- **Development & coherence:** from the paragraph count (at least 3) and linking-word hits.

- [ ] **Step 1:** Write the failing tests:
  - `SWT two sentences → form 0 and total 0`
  - `SWT one 30-word sentence covering 3/4 key points → content 3`
  - `WE 250 words → form 2; 150 words → form 1; 400 → 0 and total 0`
  - `SST 60 words → form 2`
  - `spelling counts misspellings`
  - `empty text → total 0, no throw` (Review Focus 4)
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Write the original content (SWT 5, WE 5, model answers for SST), the scorer, the views (a textarea with a live word count, a timer, and no spellcheck: `spellCheck={false}`), and `scoreAttempt`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: writing content and basic writing scoring`.

### Task 10: Speaking content, image charts, basic speech scoring, speaking screens

**Files:**
- Create: `src/content/speaking/{readAloud,repeatSentence,describeImage,retellLecture,answerShortQuestion,summarizeGroupDiscussion,respondToSituation}.ts`
- Create: `src/components/charts/ImageChart.tsx` (SVG: bar, line, pie, table, process, map)
- Create: `src/scoring/basicSpeaking.ts`
- Create: `src/questions/speaking/{ReadAloudView,RepeatSentenceView,DescribeImageView,RetellLectureView,AnswerShortQuestionView,SummarizeGroupDiscussionView,RespondToSituationView}.tsx`
- Test: `src/scoring/basicSpeaking.test.ts`, `src/components/charts/ImageChart.test.tsx`

**Interfaces:**
- Content variants:
  - `ReadAloud { text /* 40–60 words */ }`
  - `RepeatSentence { audio; sentence /* 3–9 s worth, 6–14 words */ }`
  - `DescribeImage { chart: ChartSpec; keyPoints: string[]; modelAnswer }`
  - `RetellLecture { audio /* lecture 60–90 s */; keyPoints; modelAnswer }`
  - `AnswerShortQuestion { audio; acceptedAnswers: string[] }`
  - `SummarizeGroupDiscussion { audio: { dialogue } /* 3 speakers */; keyPoints; modelAnswer }`
  - `RespondToSituation { situation: string /* also spoken */; keyPoints; modelAnswer }`
- `ChartSpec = { kind: 'bar'|'line'|'pie'|'table'|'process'|'map'; title: string; data: unknown }`. The data shape for each kind is defined in `ImageChart.tsx`.
- Produces `scoreSpeakingBasic(q, input: { transcript: string; durationSec: number; speechRecognitionAvailable: boolean }): ScoreResult`.
  - If speech recognition isn't available, it scores only form and duration (a short answer, or nothing, scores 0) and sets the notice "Speaking needs Chrome or an AI provider for full scoring". (Review Focus 5)

Criteria and maximums:
- **RA:** content 5, oral fluency 5, pronunciation 5.
- **RS:** content 3, oral fluency 5, pronunciation 5.
- **DI, RL:** content 5 (6 for RL), oral fluency 5, pronunciation 5.
- **ASQ:** vocabulary 1.
- **SGD:** content 6, oral fluency 5, pronunciation 5.
- **RTS:** appropriacy 6, oral fluency 5, pronunciation 5.

Basic heuristics:
- **Content:**
  - RA and RS: proportion of target words in the transcript, in order (use the LCS ratio).
  - Others: key-point keyword coverage.
- **Fluency:** words per minute in the 110–170 band gets max, scaled outside it, −1 for each long pause, using gaps from recognition result timestamps where available.
- **Pronunciation:** confidence from Web Speech recognition (average), scaled.
- **ASQ:** 1 if any accepted answer appears in the transcript.

- [ ] **Step 1:** Write the failing tests:
  - `RA transcript identical → content 5`
  - `RA half the words → content ≈2–3`
  - `ASQ accepted answer match → 1, case-insensitive`
  - `no speech recognition → notice set and only duration-based scoring`
  - `ImageChart renders an <svg> with title for each kind`
  - Content validity for all speaking files. Speaking now goes into `CONTENT_READY`, and `CONTENT_READY` covers all 22 types.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Write the original content (RS 12, ASQ 12, RA 8, 5 each of DI, RL, SGD and RTS). Then write the scorer and the views. Save each recording with `saveRecording`, and let the user play back their own recording in `ResultPanel`.
- [ ] **Step 4:** Run. Expected: PASS. Check manually in Chrome with a real mic for RA, RS and DI.
- [ ] **Step 5:** Commit with the message `feat: speaking content and basic speech scoring`.

### Task 11: AI providers and Settings page

**Files:**
- Create: `src/ai/provider.ts`, `src/ai/prompts.ts`, `src/ai/schema.ts`, `src/ai/providers/{none,ollama,gemini,groq}.ts`, `src/pages/Settings.tsx`
- Modify: `src/scoring/scoreAttempt.ts`
- Test: `src/ai/ai.test.ts` (mocks `fetch`)

**Interfaces:**
- **Provider:**
  - `ScoringProvider = { id: ProviderId; label: string; transcribe?(audio: Blob): Promise<{ text: string }>; scoreText(req: AiScoreRequest): Promise<AiScoreResult>; scoreAudio?(req: AiScoreRequest & { audio: Blob }): Promise<AiScoreResult>; test(): Promise<void> }`
  - `AiScoreRequest = { typeId: QuestionTypeId; prompt: string; response: string; criteria: { key: string; label: string; max: number; rubric: string }[]; keyPoints?: string[] }`
  - `AiScoreResult = { criteria: CriterionScore[]; overallFeedback: string; modelAnswer?: string }`, validated by the zod `AiScoreResultSchema`. Every criterion key must be present and every score must sit between 0 and max.
- `getProvider(settings: Settings): ScoringProvider`
- **Endpoints and defaults** (the models can be changed in Settings):
  - **Gemini:**
    - `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key=...`, with JSON response mode.
    - `scoreAudio` sends the recording as inline audio data, so pronunciation can be judged.
    - Default model: the current free Flash model. Check this at build time and put it in `DEFAULT_MODELS`.
  - **Groq:**
    - `transcribe` → `POST https://api.groq.com/openai/v1/audio/transcriptions`, model `whisper-large-v3-turbo`.
    - `scoreText` → `/openai/v1/chat/completions` with `response_format: {type:'json_object'}`.
  - **Ollama:** `POST {ollamaUrl}/api/chat` with `format: 'json'` and `stream: false`.
- **`scoreAttempt` behaviour:**
  - The provider is not `none`: transcribe (Groq), or `scoreAudio` (Gemini), or use the browser transcript (Ollama) → `scoreText` → map to `ScoreResult{method:'ai'}`.
  - On any error or invalid JSON: retry once, then return the basic result with `notice: 'AI scoring failed (<reason>) — showing basic scoring'`.
- **Settings page:**
  - Choose a provider, fill in the key/URL and model fields, and use a "Test connection" button that calls `provider.test()`.
  - Includes a short "Run locally with Ollama" guide that shows `OLLAMA_ORIGINS=* ollama serve` and `ollama pull <model>`.
  - Shows the warning "Keys stay in this browser only."
  - Has export/import backup buttons (Task 5).

- [ ] **Step 1:** Write the failing tests:
  - `gemini scoreText parses valid JSON into AiScoreResult`
  - `invalid JSON twice → basic result with notice` (Review Focus 2)
  - `HTTP 429 → retried once then basic with notice containing "rate limit"`
  - `ollama network TypeError → notice mentions OLLAMA_ORIGINS`
  - `scores are clamped/rejected when > max`
  - `groq transcribe then scoreText`
  - `key never appears in thrown error messages`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Prompts give the role "experienced PTE Academic examiner", the criteria rubric text drawn from Pearson's published descriptors in the assessor's own words, and the instruction "Return only JSON matching this schema".
- [ ] **Step 4:** Run. Expected: PASS. Check manually: with a real free Gemini key (the owner supplies it in the UI), score one Write Essay and one Read Aloud.
- [ ] **Step 5:** Commit with the message `feat: pluggable AI scoring providers and settings`.

### Task 12: Mock test, exam shell, score report

**Files:**
- Create: `src/mock/blueprint.ts`, `src/mock/assemble.ts`, `src/mock/estimate.ts`
- Create: `src/pages/MockHome.tsx`, `src/pages/MockExam.tsx`
- Create: `src/components/exam/{ExamShell,MicCheck,PersonalIntro,SectionIntro,ConfirmNext,BreakScreen,ScoreReport}.tsx`
- Test: `src/mock/mock.test.ts`, `src/pages/MockExam.test.tsx`

**Interfaces:**
- `FULL_BLUEPRINT: { section: Section; items: [QuestionTypeId, number][]; timeLimitSec?: number }[]`, with these items:
  - **Speaking & Writing:** RA 6, RS 10, DI 4, RL 2, ASQ 5, SGD 2, RTS 2, SWT 2, WE 1.
    - The section clock covers speaking only (35 min). SWT and WE use their own per-item timers.
  - **Reading** (30 min shared): RWFIB 5, MCM 2, RO 2, RFIB 4, MCS 2.
  - **Listening** (43 min shared, excluding SST's own timer): SST 1, LMCM 2, LFIB 2, HCS 2, LMCS 2, SMW 2, HIW 2, WFD 3.
  - Sectional blueprints are the matching section alone.
- `assembleMock(kind: MockSession['kind'], seenIds: Set<string>, rng?: () => number): { itemIds: string[]; reused: number }`. It prefers unseen questions and fills from seen ones when it runs short.
- `estimateScores(attempts: Attempt[]): { overall: number; skills: Record<Skill, number>; enabling: Record<string, number> }`:
  - skill = 10 + 80 × Σ(item % × weight) / Σ(weight), rounded.
  - overall = the rounded mean of the four skills.
  - enabling = averages by criterion key (grammar, oral_fluency, pronunciation, spelling, vocabulary, content, form).
- `MockExam` flow:
  1. `MicCheck`: record 3 s and play it back. Start is blocked if there's no mic or access is denied, with instructions.
  2. `PersonalIntro`: 25 s prep, 30 s recording, unscored.
  3. For each section: `SectionIntro`, then the items.
  4. `BreakScreen` (optional, 10 min, skippable) after Reading.
  5. `ScoreReport`.
- `ExamShell` rules:
  - Plain grey and white with a fixed light theme. No `AppShell`.
  - The header shows the section timer and "Question n of N".
  - Only a Next button, with a `ConfirmNext` dialog. There's no back.
  - `strict=true` throughout, and recordings stop after 3 s of silence.
  - Scores run in the background and are hidden until the report.
  - The session is saved after every item.
  - When the section time runs out, the remaining items in that section are submitted empty.

- [ ] **Step 1:** Write the failing tests:
  - `assembleMock full returns the blueprint counts in exam order`
  - `assembleMock prefers unseen and reports reused`
  - `estimateScores: all-correct → 90 every skill; all-zero → 10`
  - `MockExam resumes at currentIndex after remount` (Review Focus 3)
  - `no back button rendered; Next opens confirm dialog`
  - `scores not shown until report`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. `MockHome` offers Full test, the three sectional tests, and "Resume test" when `getUnfinishedMockSession()` returns a session. It also lists past mock reports.
- [ ] **Step 4:** Run. Expected: PASS. Manually complete a Listening sectional mock end to end.
- [ ] **Step 5:** Commit with the message `feat: real-exam mock test with score report`.

### Task 13: Dashboard, home page, polish, README, final deploy

**Files:**
- Create: `src/pages/Dashboard.tsx`, `src/pages/Home.tsx`, `src/dashboard/stats.ts`, `src/components/onboarding/Tour.tsx`
- Modify: `README.md`
- Test: `src/dashboard/stats.test.ts`

**Interfaces:**
- Produces:
  - `streakDays(attempts: Attempt[], now: number): number`, counting consecutive local days with at least 1 attempt, including today or yesterday.
  - `weakestTypes(attempts: Attempt[], n: number): { type: QuestionTypeId; avgPct: number; count: number }[]`, which ignores types with fewer than 2 attempts.
  - `skillTrend(attempts, days: number): { date: string; skills: Record<Skill, number> }[]`, built on `estimateScores`.
- Dashboard:
  - Estimated overall and skill scores (the `estimateScores` output for the last 30 days), labelled "Estimated".
  - A trend line chart (Recharts).
  - The 5 weakest types, each with a "Practise" link.
  - Recent attempts, and the streak.
  - An empty state for new users with a "Start practising" call to action.
- Home:
  - A hero section saying what it is.
  - Three entry cards: Practice, Mock test, Dashboard.
  - A line naming the AI options and showing which provider is active.
- A first-visit `Tour` with 4 steps, dismissed with localStorage `fluent90.tour`.
- README for recruiters:
  - A screenshot, the live URL, features, architecture (scoring layers, provider interface, local-first storage), how to run it locally and with Ollama, and the test command.
  - A note that the content is original.

- [ ] **Step 1:** Write the failing tests:
  - `streak counts today+yesterday = 2, gap breaks`
  - `weakestTypes ignores types with <2 attempts and sorts ascending`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Polish pass: consistent spacing and type scale, loading skeletons, focus rings, keyboard access on every question view, and responsiveness at 768px and up.
- [ ] **Step 4:** Run `npx vitest run`, `npm run validate:content`, `npm run build` and `npx tsc --noEmit`. Expected: all pass.
- [ ] **Step 5:** Run `npx vercel --prod`. Smoke-test the live URL in a fresh browser profile with no key: one question of every type in practice, and a Reading sectional mock.
- [ ] **Step 6:** Commit with the message `feat: dashboard, onboarding, README`.
