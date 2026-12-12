# Fluent90

A PTE Academic practice app that runs entirely in the browser. It covers all 22 question types, has timed mock
tests with a score report, and tracks your progress. No account and no backend: writing, reading and listening answers stay in your browser (see Privacy for speaking).

**Live:** `https://<your-vercel-url>` <!-- replace after `npx vercel --prod` -->

![Fluent90 landing page](docs/screenshot-landing.jpg)

<details>
<summary>Dashboard (with demo data)</summary>

![Fluent90 dashboard](docs/screenshot-dashboard.jpg)

</details>

<details>
<summary>On a phone</summary>

![Fluent90 landing page on a phone](docs/screenshot-landing-mobile.jpg)

</details>

**Design:** "Outlined clay" in an Ocean & Mint palette: white cards with thick ink outlines and hard offset shadows,
a blue primary with mint, lemon, pink and pastel-blue accents, and Fredoka and Nunito fonts (bundled, no font requests).
Text meets 4.5:1 contrast and dark-mode card edges meet 3:1 (checked by tests), and motion is turned off when your
device asks for reduced motion. The mock exam stays deliberately flat, like the real test.

> Not affiliated with Pearson. All practice content is original.

## Features

- **All 22 question types**, each with its own screen, exam timings and instant scoring:
  - Speaking & Writing: Read Aloud, Repeat Sentence, Describe Image, Re-tell Lecture, Answer Short Question,
    Summarize Group Discussion, Respond to a Situation, Summarize Written Text, Write Essay
  - Reading: Reading & Writing Fill in the Blanks, Multiple Choice (Multiple Answers), Re-order Paragraphs,
    Reading Fill in the Blanks, Multiple Choice (Single Answer)
  - Listening: Summarize Spoken Text, Multiple Choice (Multiple Answers), Fill in the Blanks, Highlight Correct
    Summary, Multiple Choice (Single Answer), Select Missing Word, Highlight Incorrect Words, Write from Dictation
- **Practice hub:** the Practice tab shows your estimated scores, the four mock tests and every question type. Each
  type opens a page with what the task is about, how it is scored and a numbered list of its questions, with your
  best score on each one you have tried. Every question has its own address (`/practice/<type>/<question>`).
- **Study tab:** original notes on all 22 question types: what each tests, timing, how it is scored, a method,
  common mistakes and a worked example, plus links to Pearson's official free and paid resources. Timings and
  scoring rules follow Pearson's public test-format pages.
- **Mock tests** under real-exam rules: a full test (about 2 hours, with an optional 10-minute break after Reading) or
  one part (Speaking & Writing, Reading, Listening). There are section timers and no going back. Next asks for
  confirmation, audio plays once, and scores stay hidden until the report. A test resumes where it left off after a
  refresh, and any answer that was lost counts as 0. The report shows estimated overall, skill and enabling-skill
  scores on the 10–90 scale.
- **Dashboard:** estimated overall and skill scores for the last 30 days, a 30-day trend chart, your 5 weakest
  question types (each links to its practice page), recent attempts and a daily streak.
- **Listening audio:** recordings are read by the browser's speech voice. If a page opens without a click
  first, a Play button appears, because browsers block speech until then. If the browser voice is silent,
  Settings → Listening voice switches to Gemini's voice (`gemini-3.8-flash-lite-tts`) using your own free Gemini
  key. Each clip is made once and kept in the browser's Cache Storage. Only the script is sent to Google, and the
  browser voice takes over if Gemini fails.
- **Answer review:** the answer key for objective types, and a model answer, transcript and recording playback for
  speaking and writing.
- **Accessible:** keyboard support on every question (including Re-order Paragraphs: Alt + ↑/↓), visible focus rings,
  a skip link, light and dark themes, and layouts that work from 768 px wide upwards. A first-visit tour explains
  the app in 4 steps.

## Architecture

```
src/
  domain/      question type registry, timings, skill weights
  content/     original question bank (140 items) + zod schema + validator
  questions/   one view per question type, shared by practice and mock
  flow/ audio/ prep/response timers, recorder, browser speech recognition and text-to-speech
  scoring/     exact scoring, basic heuristics, scoreAttempt() entry point
  ai/          ScoringProvider interface + Gemini, Groq, Ollama providers, prompts, response schema
  mock/        blueprints, test assembly, 10–90 score estimation
  dashboard/   streak, weakest types, skill trend
  storage/     IndexedDB (attempts, mock sessions, recordings), localStorage (settings), backup
```

### Scoring layers

Every answer goes through one function, `scoreAttempt(question, response, settings)`:

1. **Exact (Pearson-style partial credit).** All reading and listening types except Summarize Spoken Text are
   scored locally and deterministically. Multiple-answer and Highlight Incorrect Words give +1 per correct pick and −1
   per wrong pick, never below 0. Fill in the blanks gives 1 per blank. Re-order Paragraphs gives 1 per correct
   adjacent pair. Write from Dictation gives 1 per word, in any order. Comparisons ignore case, edge punctuation and
   curly vs straight quotes.
2. **Basic heuristics (no AI).** Writing is scored on form (word and sentence counts), key-point coverage, a spelling
   check against a bundled word list, vocabulary range (type-token ratio) and simple grammar and structure signals.
   Speaking is scored from the browser's speech-recognition transcript: word match or key-point coverage for content,
   pace and pauses for fluency, and recognition confidence as a rough signal for pronunciation. **Basic scoring is a rough
   heuristic. Add an AI provider for a real assessment.**
3. **Optional AI.** You choose a provider in Settings:
   - **Gemini** (free key from Google AI Studio) listens to the recording itself, so it can judge pronunciation.
   - **Groq** (free key) transcribes the recording with **Whisper**, then scores the transcript with a Llama model.
   - **Ollama** runs a model on your own computer. It needs no key, and it stays local only when its URL is localhost.

   The model gets the task, the rubric for each criterion and the candidate response as a JSON-encoded string marked
   as data, not instructions. Its answer must match a zod schema: each requested criterion exactly once, and every
   score within range. Form is always computed locally. On a failure the call is retried once (after the
   `Retry-After` wait on a 429). Errors that a retry can't fix, such as a bad key, bad settings or a timeout, are not
   retried. In every failure case the app falls back to basic scoring with a notice, so a score always appears.

### Provider interface

```ts
type ScoringProvider = {
  id: 'none' | 'ollama' | 'gemini' | 'groq'
  label: string
  transcribe?(audio: Blob): Promise<{ text: string }>
  scoreText(req: AiScoreRequest): Promise<AiScoreResult>
  scoreAudio?(req: AiScoreRequest & { audio: Blob }): Promise<AiScoreResult>
  test(): Promise<void>
}
```

To add a provider, implement this interface in `src/ai/providers/` and add it to `getProvider()`. Error messages are
fixed templates, so an API key can never leak into a notice, a stored attempt or a log.

### Local-first storage

- **IndexedDB** (via `idb`) stores attempts, mock sessions and speaking recordings.
- **localStorage** stores settings (provider, keys, models), the theme and the tour flag.
- **Export / import:** Settings → Backup downloads a JSON file of your attempts and mock tests (recordings are not
  included) and restores it on any device. Imports are validated first.
- If storage is unavailable (for example in some private-browsing modes), practice still works, and the Dashboard
  explains why it is empty.

### Privacy

There is no server. API keys stay in your browser and go only to the provider you choose (Gemini keys in a request
header, never in the URL). Writing, reading and listening answers stay in the browser. Speaking answers are transcribed by the browser's
speech service; in Chrome that means Google's servers (Chrome or Edge recommended). With an AI provider, your answers
go to that provider. Ollama stays local only when its URL is localhost. Listening audio uses the browser's
text-to-speech.

## Run it locally

Requires Node 20 or later.

```bash
cd fluent90
npm install
npm run dev               # http://localhost:5173
```

### With Ollama (free, fully local AI scoring)

```bash
ollama pull llama3.1:8b
# Quit the Ollama desktop app first (or set OLLAMA_ORIGINS in its environment), then:
OLLAMA_ORIGINS=http://localhost:5173 ollama serve    # or OLLAMA_ORIGINS=* to allow any site
```

Then open Settings → AI scoring → Ollama → **Test connection**. If the browser asks whether this site may access
devices on your local network, allow it.

## Tests and checks

```bash
npm test                  # Vitest + Testing Library (jsdom): 270 tests in 31 files
npm run typecheck         # tsc --noEmit (strict)
npm run validate:content  # checks every question in the bank against its schema and rules
npm run build             # typecheck + production build
```

## Deploy

It is a static SPA. `vercel.json` already rewrites every path to `index.html`, so deep links like
`/practice/read-aloud` work.

```bash
cd fluent90
npx vercel --prod
```

Then put the URL in the **Live** line at the top of this file.

## Tech stack

React 18, TypeScript (strict), Vite, Tailwind CSS 3, React Router 7, Recharts (lazy-loaded with the Dashboard
chart), zod, idb, Vitest, Testing Library, fake-indexeddb.

## Content

All questions, passages, scripts, charts and model answers were written for this project. None are copied from
Pearson or from any test-prep provider. Listening audio is generated in the browser from original scripts.
