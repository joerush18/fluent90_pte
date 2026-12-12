# Practice Hub, Module Pages and Study Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Practice into a hub (stats, mock tests, modules), add a module page before each question, add a Study tab with original notes for all 22 question types, and simplify the top bar to Home · Practice · Study · Settings (not pinned) with a back-to-top button.

**Architecture:** Routes in `src/routes.tsx`; the existing runner moves from `?q=<id>` to `/practice/:typeId/:questionId`. Study notes are typed data (`src/content/studyNotes.ts`) read by both the module page and the Study pages. The hub reuses `buildDashboard` and the Dashboard's score tiles, and the existing module cards.

**Tech Stack:** React 18, TS strict, React Router 7, Tailwind 3 (outlined clay kit), Vitest + Testing Library. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-12-practice-hub-study-design.md`

Paths relative to `fluent90/`. Branch `design/outlined-clay`.

## Global Constraints

- Top bar links, in order: Home `/`, Practice `/practice`, Study `/study`, Settings `/settings`. Not `sticky`.
- Practice is active on `/practice/**`, `/dashboard`, `/mock`; Study on `/study/**`.
- Back-to-top: accessible name "Back to top"; bottom-right; shows after `scrollY > innerHeight`; smooth scroll, `'auto'` under `prefers-reduced-motion: reduce`; focuses `#main` afterwards; not rendered on `/mock/:sessionId` (outside the shell already).
- Runner path `/practice/:typeId/:questionId`; old `?q=<id>` on `/practice/:typeId` redirects (replace) to the path form; unknown id → the type's first question.
- Notes: original words only; timing/scoring traced to Pearson's free Test Taker Handbook / Score Guide / preparation pages; unconfirmed timing omitted (`timing` optional). Links only `https://` on `pearsonpte.com` or `pearson.com`, opened with `target="_blank" rel="noopener noreferrer"` and an "(opens in a new tab)" sr-only label.
- Outlined clay style; text ≥ 4.5:1; focus visible; tap targets ≥ 44px; no emoji; 375px no horizontal scroll; light and dark.
- Mock exam screens untouched. "Not affiliated with Pearson" stays in the footer.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A saved old link `/practice/read-aloud?q=read-aloud-03` must open question 3, not the module page — Task 2 test.
2. Browser Back after Prev/Next should step through questions, then return to the module page (path changes push history) — Task 2 test asserts `navigate` is a push (no `replace`) for Prev/Next.
3. A worked-example `questionId` that does not exist would render a broken example — Task 4 data test.
4. Study page for an unknown type (`/study/nope`) must show a not-found message, not crash — Task 5 test.
5. Back-to-top must not cover the bottom of short pages or the practice "Submit" area on phones — appears only after one screen of scroll (Task 1 test) and sits above content with `bottom-4 right-4` + safe-area; checked in Task 6 browser pass.

---

### Task 1: Top bar and back-to-top

**Files:** Modify `src/components/layout/AppShell.tsx`, `src/components/layout/AppShell.test.tsx`; create `src/components/layout/BackToTop.tsx`.

**Interfaces:** Produces `BackToTop(): JSX.Element | null` (default export), rendered once by `AppShell`.

- [ ] **Step 1:** Update `AppShell.test.tsx`: replace the "floating top bar" test with "has four top-bar links in order and is not pinned" — nav `Main` link names equal `['Home','Practice','Study','Settings']`; the nav's closest `header` class does not contain `sticky`. Add "marks Practice active on the dashboard and mock pages" (`at('/dashboard')` → link Practice has `aria-current="page"`; same for `/mock`), "marks Study active on study pages" (`at('/study')`). Add "shows Back to top only after scrolling a screen": render, `queryByRole('button',{name:'Back to top'})` is null; set `window.scrollY = innerHeight + 1` (defineProperty) and fire `scroll` on window → button present; click with `window.scrollTo = vi.fn()` → called with `{ top: 0, behavior: 'smooth' }`.
- [ ] **Step 2:** `npx vitest run src/components/layout` → FAIL.
- [ ] **Step 3:** Links array → Home, Practice (icon practice), Study (new book icon path `M2 4.5C4.5 3.5 7 3.6 9 5v11c-2-1.4-4.5-1.5-7-.5v-11Zm16 0v11c-2.5-1-5-.9-7 .5V5c2-1.4 4.5-1.5 7-.5Z`), Settings. Practice `NavLink` active via `useLocation` when path starts with `/practice`, `/dashboard` or `/mock` (use `className`/`aria-current` from a computed boolean; NavLink's own `isActive` is not enough). Remove `sticky top-0 z-40` from `header`. `BackToTop`: `useState(false)`, passive `scroll` listener, `clay-btn clay-btn-primary fixed bottom-4 right-4 z-40 !h-12 !w-12 !rounded-full !p-0` with arrow-up svg (`aria-hidden`), `style={{ marginBottom: 'env(safe-area-inset-bottom)' }}`; after scroll focus `document.getElementById('main')` with `{ preventScroll: true }`. `/study` routes arrive in Task 5; until then `/study` renders NotFound inside the shell, which is enough for the active-link test.
- [ ] **Step 4:** `npx vitest run` → all PASS (update any test that clicked "Dashboard" or "Mock test" in the top bar to navigate directly); `npx tsc --noEmit` OK.
- [ ] **Step 5:** Commit `feat: four-tab top bar and back-to-top button`.

### Task 2: Runner path and redirect

**Files:** Modify `src/routes.tsx`, `src/pages/PracticeRunner.tsx`, its tests (`src/pages/PracticeRunner.test.tsx`), `src/pages/Dashboard.tsx` (weakest-type "Practise" links stay `/practice/${type}` — now the module page, no change needed), any test using `?q=`.

**Interfaces:** Produces route `/practice/:typeId/:questionId` → `PracticeRunner`; helper `practicePath(type: QuestionTypeId, questionId?: string): string` exported from `src/pages/PracticeRunner.tsx` (`/practice/${type}` or `/practice/${type}/${questionId}`). Route `/practice/:typeId` is temporarily still `PracticeRunner` until Task 3 swaps in the module page; `PracticeRunner` with no `questionId` and a `?q` → `<Navigate replace to={practicePath(type, q)} />`.

- [ ] **Step 1:** Tests in `PracticeRunner.test.tsx`: "opens the question named in the path" (`/practice/read-aloud/read-aloud-03` → "Question 3 of 8"); "redirects an old ?q link to the path form" (MemoryRouter at `/practice/read-aloud?q=read-aloud-03`, render a `<Routes>` with both routes and a location probe → pathname `/practice/read-aloud/read-aloud-03`); "unknown id opens the first question" (`/practice/read-aloud/nope` → "Question 1 of 8"); "Next pushes a new history entry" (click Next, then `navigate(-1)` via a probe/back button → "Question 1 of 8"). Convert existing tests from `?q=` to path form.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Runner reads `useParams().questionId`; `go(i)` uses `navigate(practicePath(type, questions[(i+total)%total].id))` (push). Drop `useSearchParams` from `Runner`. BackLink "All question types" → `/practice/${type}` labelled "Back to {def.label}" (module page). 
- [ ] **Step 4:** `npx vitest run`, `npx tsc --noEmit` → green.
- [ ] **Step 5:** Commit `feat: question path in the practice URL, old ?q links redirect`.

### Task 3: Study notes data

**Files:** Create `src/content/studyNotes.ts`, `src/content/studyNotes.test.ts`.

**Interfaces:** Produces
```ts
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
export const STUDY_NOTES: Record<QuestionTypeId, StudyNote>
export const OFFICIAL_RESOURCES: (StudyLink & { blurb: string })[]
```

- [ ] **Step 1:** Research: read Pearson's free Test Taker Handbook / Score Guide and preparation pages (web; the `web-fetch` agent can read PDFs). Write a short source list (URL + what each confirms) in the commit message body. Do not copy wording.
- [ ] **Step 2:** Tests: every `QuestionTypeId` has a note; `tests` non-empty; `scoring.length ≥ 1`, `method.length` 3–6, `mistakes.length` 2–4, all strings non-empty and trimmed; `timing` if present non-empty; `getQuestion(example.questionId)?.type === type`; `walkthrough` ≥ 60 chars; every link url matches `/^https:\/\/(www\.)?(pearsonpte|pearson)\.com\//`; no `\p{Extended_Pictographic}` in any string; `OFFICIAL_RESOURCES.length ≥ 3` with non-empty blurbs.
- [ ] **Step 3:** Run → FAIL. Write all 22 notes in full (plain English, ~120–200 words each). `OFFICIAL_RESOURCES`: Smart Prep / free practice (needs free myPTE account), official practice tests, Test Taker Handbook & Score Guide page, The Official Guide (paid).
- [ ] **Step 4:** Run → PASS; tsc OK.
- [ ] **Step 5:** Commit `feat: original study notes for all 22 question types`.

### Task 4: Module page and Practice hub

**Files:** Create `src/pages/ModulePage.tsx`, `src/pages/ModulePage.test.tsx`, `src/content/questionTitle.ts` (+ test); modify `src/routes.tsx`, `src/pages/PracticePicker.tsx` (becomes the hub), `src/pages/PracticePicker.test.tsx`, `src/pages/Dashboard.tsx` (export `ScoreTiles`).

**Interfaces:**
- Consumes `STUDY_NOTES` (Task 3), `practicePath` (Task 2), `buildDashboard` + `ScoreTiles({ data })` from `pages/Dashboard`, `listAttempts({ type })`.
- Produces `questionTitle(q: Question): string` — first 8 words of the question's main text (`prompt`, else `passage`, else first paragraph/`text`), with `…` if cut; fallback `''` (row then shows only "Question N").
- Route `/practice/:typeId` → `ModulePage`.

- [ ] **Step 1:** Tests. `questionTitle`: one case per field kind, truncation adds `…`. ModulePage: "shows about, study link and numbered questions" (`/practice/read-aloud`: h1 "Read Aloud"; text of `STUDY_NOTES['read-aloud'].tests`; link "Study notes" → `/study/read-aloud`; 8 links to `/practice/read-aloud/read-aloud-0N`; first row name contains "Question 1"); "Start with question 1" link → first question path; "shows your best score on attempted questions" (mock `listAttempts` with one attempt 3/4 on read-aloud-02 → row 2 shows "Best 75%"); "unknown type shows not found" (`/practice/nope`). Hub (PracticePicker tests): h1 "Practice"; region "Your progress" with link "Open dashboard" → `/dashboard`; empty state text "Answer a question to see your scores here." when no attempts; region "Mock tests" with 4 entries and link "Open mock tests" → `/mock`; module cards link to `/practice/<type>` (not a question path); keep the hash-scroll tests.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Hub order: header → Your progress (`ScoreTiles` when `buildDashboard(...).estimate`, else empty-state card) → Mock tests (four compact `clay-sm` cards from `MOCK_KINDS` with title + item count, each linking to `/mock`; export `itemCount` from `MockHome` or compute the same way) → existing module sections. Module page: back link "All question types" → `/practice`; chip + h1 + badge; "About this task" `clay` card (tests, timing if present, first scoring line, link "Study notes"); buttons "Start with question 1" (primary) and "Random question"; ordered list of rows (`clay-sm`, number, `questionTitle`, difficulty chip, best %).
- [ ] **Step 4:** `npx vitest run`, tsc → green.
- [ ] **Step 5:** Commit `feat: practice hub and module pages`.

### Task 5: Study pages

**Files:** Create `src/pages/StudyOverview.tsx`, `src/pages/StudyNotes.tsx`, `src/pages/Study.test.tsx`; modify `src/routes.tsx`.

**Interfaces:** Consumes `STUDY_NOTES`, `OFFICIAL_RESOURCES`, `QUESTION_TYPES`, `SECTIONS`, `getQuestion`, `practicePath`. Routes `/study` → `StudyOverview`, `/study/:typeId` → `StudyNotes`.

- [ ] **Step 1:** Tests: overview h1 "Study"; three section headings from `SECTIONS`; 22 links to `/study/<type>`; region "Official resources" with ≥3 links each having `target="_blank"` and `rel` containing `noopener`; notes page `/study/write-essay` has h2s "What it tests", "Timing" (only if `timing`), "How it is scored", "Method", "Common mistakes", "Worked example", "Official resources"; link "Practise this" → `/practice/write-essay`; "Next: …" links to the next type in `QUESTION_TYPES` order and none on the last; `/study/nope` shows "Study notes not found" with link back to `/study`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement; worked example shows the question's main text excerpt (via `questionTitle`-style first 40 words is fine) then the walkthrough.
- [ ] **Step 4:** `npx vitest run`, tsc, `npm run build` → green.
- [ ] **Step 5:** Commit `feat: Study tab with notes for every question type`.

### Task 6: Links, tour, browser pass

**Files:** Modify `src/components/onboarding/Tour.tsx` (steps: Welcome; Practice — "Your hub: scores, mock tests and every question type. Open a type to read about it and pick a question."; Study — "Plain-English notes on every question type: what it tests, how it is scored and a method to follow."; last step retitled "AI feedback": "Add a free AI provider in Settings for detailed speaking and writing feedback. Your Dashboard lives in the Practice hub."), Tour tests, README feature list (mention Study + hub).

- [ ] **Step 1:** Update Tour test expectations for new step titles `['Welcome to Fluent90','Practice','Study','AI feedback']` → run → FAIL → implement → PASS.
- [ ] **Step 2:** Browser (`.claude/launch.json` `fluent90`): `/`, `/practice`, `/practice/read-aloud`, `/practice/read-aloud/read-aloud-03`, `/study`, `/study/write-essay`, `/dashboard`, `/mock` at 375 and 1440, light and dark: no horizontal scroll, back-to-top appears after a screen and returns to top, top bar scrolls away, no console errors. Fix findings with a test where behavioural.
- [ ] **Step 3:** Refresh README screenshots (landing, dashboard) if the top bar changed them; commit `docs: hub and study in README` and `fix:` commits as needed.
