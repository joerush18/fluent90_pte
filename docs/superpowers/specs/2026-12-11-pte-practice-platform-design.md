# PTE practice platform: design

Date: 2026-12-11. Status: draft for approval.

## Intent and why

A polished practice platform for the new PTE Academic, covering all 22 scored question types. It has two jobs:

1. **Portfolio piece.** The owner will show it to recruiters while applying for jobs. A recruiter must be able to open a public link and try it within seconds: no install, no sign-up, no API key.
2. **Real study tool.** The owner will use it to prepare for PTE, so the practice screens, timing, scoring and feedback have to be useful, not demo-grade.

Audience: self-study students. There are no teachers, classes, homework or institute features.

Recon on APEUni and Language Academy (see `apeuni-findings.md`) shaped the feature set: practice by question type, AI scoring, mock tests, score history and weak-area tracking. Nothing is copied from them: no questions, branding, wording, layout or API.

## Goals

- All 22 question types, each with a screen that follows real exam behaviour: prep timer, response timer, recording rules, word limits, and audio that plays once in the exam modes.
- An original question bank written for this project: at least 5 questions per type (110+ in all), at realistic difficulty.
- Scoring for every type:
  - Objective types are scored exactly in code, following Pearson's published partial-credit rules.
  - Speaking and writing are scored by AI on Pearson's criteria (content, form, grammar, vocabulary, spelling, development and coherence, oral fluency, pronunciation). The AI returns a score per criterion with feedback, an estimated score on PTE's 10–90 scale, and a model answer.
- Pluggable AI providers, chosen in Settings:
  - **None (default):** works with no key. Objective types are scored fully. Speech is transcribed by the browser's built-in recognition (Web Speech API) and given heuristic fluency and content scores, clearly labelled "basic scoring".
  - **Ollama (local):** text scoring through a model running on localhost.
  - **Google Gemini (free key):** text scoring. It can also score pronunciation from the audio itself, since Gemini accepts audio input.
  - **Groq (free key):** Whisper speech-to-text plus an open model for text scoring.
  - Keys are typed in by the user and kept only in that browser's localStorage, never in the code or the repository.
- Practice mode (one type, as many questions as you like, retry, see the model answer) and mock test mode (a full timed test in exam section order with an overall score report).
- A progress dashboard: estimated score per skill (Speaking, Writing, Reading, Listening), attempt history, weakest question types, and a streak.
- A premium look: modern, fast and responsive (desktop first, usable on a tablet), with light and dark themes.
- Deployed as a static site on Vercel, with a public URL to put in the owner's CV.

## Non-goals

- Accounts, login, payments, subscriptions, or any server or database.
- Teacher, class or institute features.
- PTE Core, UKVI-only variants, IELTS or NAATI.
- A native mobile app.
- Claiming official accuracy. Scores are estimates, and the app says so.

## Anti-goals (a failure even if it works)

- Any copied question content or branding from APEUni, Language Academy, Pearson practice tests or "prediction" banks.
- A recruiter hitting a blank screen, an error or a "please add an API key" wall on first load. The no-key path must look complete.
- An API key committed to the repository or sent anywhere except the chosen provider.
- Timings or rules that differ from the real exam, because that makes it useless for the owner's own practice.

## Constraints

- Free to run: free hosting, free or local AI only.
- Runs entirely in the browser. API calls go straight from the browser to the provider. Ollama needs `OLLAMA_ORIGINS` set so the browser is allowed to call it; the Settings page explains how.
- Microphone recording uses MediaRecorder. The Web Speech API works in Chrome and Edge; in other browsers without a key, the app says that speaking needs Chrome or an AI provider.
- Listening audio comes from text scripts through the browser's speech synthesis (`speechSynthesis`), with distinct voices for discussions where available. Recorded audio files are not required.
- Describe Image visuals (bar, line and pie charts, tables, maps, process diagrams) are drawn as SVG from data stored with each question.

## Approaches considered

- **A. Browser app with switchable AI providers.** Chosen: the only option that is both one-click for recruiters and free to use for practice.
- **B. Full-stack app (Next.js, database, logins, server-side scoring).** Looks more like a real company product, but it needs hosting and a database, puts the owner's free keys on a public server where strangers could use them up, and is about twice the work.
- **C. Fully local Python app with local Whisper and Ollama.** Best privacy and unlimited practice, but a recruiter would have to install things to try it.

## Decisions taken

- Approach A.
- Self-study only.
- 22 question types (the original 20 plus Summarize Group Discussion and Respond to a Situation):
  - **Speaking & Writing (9):** Read Aloud, Repeat Sentence, Describe Image, Re-tell Lecture, Answer Short Question, Summarize Group Discussion, Respond to a Situation, Summarize Written Text, Write Essay.
  - **Reading (5):** Reading & Writing Fill in the Blanks, Multiple Choice (multiple answers), Reorder Paragraphs, Reading Fill in the Blanks (drag and drop), Multiple Choice (single answer).
  - **Listening (8):** Summarize Spoken Text, Multiple Choice (multiple answers), Fill in the Blanks, Highlight Correct Summary, Multiple Choice (single answer), Select Missing Word, Highlight Incorrect Words, Write from Dictation.
- Free AI only: local Ollama, or free Gemini and Groq keys.
- Original question content, researched against Pearson's official formats.

## Calls made by Claude (open to correction)

- **Stack:**
  - React 18, TypeScript and Vite.
  - Tailwind CSS with shadcn/ui-style components.
  - React Router; Zustand for state.
  - IndexedDB (through `idb`) for attempts and recordings.
  - Vitest for the scoring logic.
  - Recharts for the dashboard.
  - Chosen because recruiters recognise them.
- **Product name:** "Fluent90", a placeholder name. The owner can rename it.
- **Question bank** stored as typed JSON or TypeScript files in the repository, one file per type, so adding questions is easy.
- **AI scoring** works through one `ScoringProvider` interface: `transcribe(audio)`, `scoreText(task, response)`, and optionally `scoreAudio`. Every prompt asks for strict JSON against a schema and is validated with zod. A malformed reply is retried once, then falls back to basic scoring.
- **Estimated overall score** comes from a documented approximation of Pearson's skill weighting. It's labelled an estimate.
- **Mock test:** one full test assembled from the bank, plus sectional tests for each skill.

- **Bank size and mocks.**
  - The bank holds enough for one full mock test plus practice: 12 each for Repeat Sentence and Answer Short Question, 8 each for Read Aloud, Write from Dictation and Fill in the Blanks, and at least 5 of every other type. That's roughly 150 questions.
  - The mock follows the item counts in Pearson's published ranges, fixed at the middle of each range.
  - Mocks prefer questions the user hasn't seen, but reuse is allowed (with a note) once the bank runs out.
  - Sectional tests take a smaller slice of the same bank.
- **Practice mode is forgiving; mock mode is strict.**
  - Practice: audio can be replayed, prep can be skipped, responses can be re-recorded or re-submitted, and the transcript and model answer show after submitting. Timers still run at exam values.
  - Mock: exact exam rules. Audio plays once, there's no pause or skip, there's one attempt, and the timers auto-advance.
  - All 22 screens share a single question-flow component with a strict/relaxed flag.
- **No-key scoring for writing.** Summarize Written Text, Write Essay and Summarize Spoken Text get basic scores on:
  - form (word count and sentence rules, exact as Pearson defines them)
  - spelling (a bundled English word list)
  - content (keyword overlap with the question's key points)
  - simple grammar and vocabulary signals (sentence length, capitalisation and punctuation, lexical variety)

  The results screen shows the same per-criterion layout as AI scoring, labelled "basic scoring". The mock overall score works the same way with or without a key.
- **Content.** Claude writes all questions, scripts, chart data, answer keys and model answers, checked against Pearson's official format guide. A small script validates every question (fields present, word counts within range, answer keys consistent). The owner may review content but isn't required to.

- **The mock test feels like the real exam** (owner's requirement). Its own full-screen "exam shell", separate from the app's normal look:
  - **Before the test:** a plain, test-centre-style screen (no app navigation, no dark mode) with a mic and headset check, a recorded unscored personal introduction, and exam-style instructions before each section.
  - **On screen:** the section timer and the question number ("12 of 64") in the header, and a recording status box with a beep and a progress bar. Recording ends automatically after 3 seconds of silence, as in the exam.
  - **Moving through:** a Next button only (no going back), with a "click Next to confirm" dialog. An optional 10-minute break after Reading.
  - **During the test:** no scores or feedback until the end. Then a score report with the overall score, the four skill scores and the enabling-skill breakdown.
  - **No Pearson branding:** the shell imitates the exam's behaviour and layout conventions, not Pearson's logo, colours or wording.
- **Where things are stored: no database, everything is local.**
  - **Questions** ship inside the app as typed data files (`src/content/<type>.ts`), which makes them versioned, reviewable and fast. Audio is generated from scripts, and images are drawn as SVG from data.
  - **Attempts, scores, recordings and settings** live in the browser's IndexedDB. Tables:
    - `attempts`: question id, mode, response, transcript, per-criterion scores, provider used, timestamp
    - `mockSessions`
    - `recordings`
    - `settings`
  - **Dashboard numbers** are calculated from `attempts`.
  - **Backup:** progress can be exported and imported as a JSON file to move between browsers.
  - **Later:** cloud sync (for example Supabase's free tier) is possible behind the same storage interface. It's out of scope now.
- **Release order.** All 22 types ship, built in vertical slices so a working public link exists early:
  1. App shell, storage, and the objective Reading and Listening types with exact scoring. Deploy.
  2. Writing and speaking types with basic scoring.
  3. AI providers.
  4. Mock test exam shell.
  5. Dashboard polish.

## Left to the builder

- Exact visual design within "premium, modern, light and dark".
- Specific default models for each provider (for example a Gemini Flash model, a Groq Llama or GPT-OSS model, and an Ollama model suggestion), chosen from what is current and free when building.
- The heuristic formulas for basic scoring.
- Folder structure and component breakdown.
- Wording of feedback and the order of the onboarding tour.
