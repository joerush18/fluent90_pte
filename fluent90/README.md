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
  Settings → Listening voice switches to an AI voice using your own key: Gemini (`gemini-3.8-flash-lite-tts`,
  free key), OpenAI (`gpt-4o-mini-tts`) or Groq (`canopylabs/orpheus-v1-english`, which reads at most 200
  characters a request, so recordings are split at sentences). Each clip is made once and kept in the browser's
  Cache Storage. Only the script is sent to that provider, and the browser voice takes over if it fails.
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
  ai/          ScoringProvider interface + Gemini, Groq, OpenAI, Anthropic, Ollama providers, prompts, response schema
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
   - **OpenAI** (paid key) transcribes the recording with `gpt-transcribe`, then scores the transcript with
     `gpt-6-luna` by default.
   - **Anthropic** (paid key) scores with Claude (`claude-opus-5-5` by default; `claude-haiku-5-5` costs less).
     It has no transcription, so speaking is scored from the browser's transcript.
   - **Ollama** runs a model on your own computer. It needs no key, and it stays local only when its URL is localhost.

   The model gets the task, the rubric for each criterion and the candidate response as a JSON-encoded string marked
   as data, not instructions. Its answer must match a zod schema: each requested criterion exactly once, and every
   score within range. Form is always computed locally. On a failure the call is retried once (after the
   `Retry-After` wait on a 429). Errors that a retry can't fix, such as a bad key, bad settings or a timeout, are not
   retried. In every failure case the app falls back to basic scoring with a notice, so a score always appears.

### Provider interface

```ts
type ScoringProvider = {
  id: 'none' | 'ollama' | 'gemini' | 'groq' | 'openai' | 'anthropic'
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
text-to-speech, or the AI voice you choose (only the recording's script is sent to that provider).

### AI scoring: what each question costs

Only speaking and writing answers go to the AI. Reading, listening, Write from Dictation and Answer Short Question
are marked in the browser and cost nothing on every provider. A scoring request measured from the app is 650 to
1,150 tokens in (Write Essay and the summaries are the largest); the reply is about 400 to 600 tokens. The table
assumes 1,200 in and 600 out, plus a 40-second recording for speaking.

| Provider (default model) | Free key? | Writing answer | Speaking answer | 100 answers (half speaking, half writing) |
|---|---|---|---|---|
| None (basic scoring) | n/a | $0 | $0 | $0 |
| Ollama (on your computer) | n/a | $0 | $0 | $0 |
| Gemini `gemini-3.8-flash` | Yes, daily limits | $0.003 ($0.006 from 2027) | about $0.004 (Gemini also listens to the recording) | about $0.35 ($0.70 from 2027) |
| Groq `llama-3.3-70b-versatile` + Whisper | Yes, daily limits | price not published | + $0.0004 for Whisper | not published |
| OpenAI `gpt-6-luna` + `gpt-transcribe` | No | $0.0004 | $0.0034 (transcription is most of it) | about $0.19 |
| Anthropic `claude-haiku-5-5` | No | $0.0004 | $0.0004 (browser transcript) | about $0.04 |
| Anthropic `claude-sonnet-5-5` | No | $0.008 | $0.008 | about $0.84 |
| Anthropic `claude-opus-5-5` (default) | No | $0.017 or more | $0.017 or more | about $1.70 or more |

Models that think before answering (Claude, Gemini 3.8 Flash) bill that thinking as output, so a reply can cost
more than the table shows; Claude Opus is the most likely to. Free keys cost nothing but stop at the provider's
daily limit; when that happens the app falls back to basic scoring with a notice. Groq lists
`llama-3.3-70b-versatile` as "contact sales" for paid use and publishes no per-token price.

Prices per 1M tokens (input / output): Gemini 3.8 Flash $0.75 / $3.75 to 31 Dec 2026, then $1.50 / $7.50;
OpenAI gpt-6-luna $0.10 / $0.50; Claude Opus 5.5 $4 / $20, Sonnet 5.5 $2 / $10, Haiku 5.5 $0.10 / $0.50.
Transcription: OpenAI gpt-transcribe $0.0045 a minute; Groq whisper-large-v3-turbo $0.04 an hour. From each
provider's pricing page, checked 12 December 2026, in US dollars.

### AI voice: what it costs

Each clip is made once and then kept in the browser, so the cost below is roughly a one-off for the whole question
bank: 80 recordings, about 8,200 words, about 55 minutes of speech. Google counts audio output at 25 tokens per
second, so the full bank is about 82,000 audio tokens. The text sent in is about 11,000 tokens, which costs under
1 cent on every model.

| Model | Free tier | Paid: audio output per 1M tokens | Whole bank, paid | One clip (about 40 s), paid |
|---|---|---|---|---|
| `gemini-3.8-flash-lite-tts` (used now) | Yes | $6 to 31 Dec 2026, then $12 | $0.49, then $0.99 | under 1 cent |
| `gemini-3.8-flash-tts` | Yes | $9 to 31 Dec 2026, then $18 | $0.74, then $1.48 | about 1 cent |
| `gemini-2.5-flash-preview-tts` | Yes | $10 | $0.82 | about 1 cent |
| `gemini-3.1-flash-tts-preview` | Yes | $20 | $1.64 | about 2 cents |
| `gemini-2.5-pro-preview-tts` | No | $20 | $1.64 | about 2 cents |

On a free key you pay nothing, but Google sets a daily request limit for each model and does not publish the
limits for voice models. Lite models are usually the fastest; Google does not publish speed figures for these voices.
Prices come from Google's pricing page (aistudio.google.com/docs/pricing), checked 12 December 2026, in US dollars.
They can change.

OpenAI and Groq voices (the bank is about 46,000 characters):

| Voice | Free tier | Price | Whole bank, paid |
|---|---|---|---|
| Groq `canopylabs/orpheus-v1-english` | Not published | $22 per 1M characters (preview model) | about $1.01 |
| OpenAI `gpt-4o-mini-tts` | No | $12 per 1M audio tokens + $0.60 per 1M text tokens | under about $1 |

OpenAI does not say how many audio tokens a second of speech uses, so its figure is an estimate. OpenAI's page says
`gpt-4o-mini-tts` shuts down on 6 January 2027 and names no replacement for this kind of request; after that date the
OpenAI voice will fail and the app will fall back to the browser voice. Groq reads 200 characters per request, so a
long lecture takes about 20 requests the first time. Anthropic has no text-to-speech, and neither does Ollama's API: its chat endpoint
returns text only and has no transcription endpoint, so with Ollama, speaking is scored from the browser's transcript.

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
