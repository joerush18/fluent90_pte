# Practice hub, module pages and Study tab: design

Date: 2026-12-12 · Status: reviewed, awaiting owner approval · Branch: continue on `design/outlined-clay` (or a branch cut from it)

## Intent

Fluent90 should feel like a course, not a question bank: learn a question type, then practise it, with progress and
mock tests in one place. Today clicking a question type in Practice jumps straight into question 1, there is nowhere to
learn how a task works, and the top bar carries five tabs.

## What the owner decided

- **Module page first.** Clicking a question type ("module") opens a page about it and its list of questions. Picking a
  question opens the existing practice screen.
- **Top bar: Home, Practice, Study, Settings** — in that order. Dashboard and Mock test leave the bar.
- **The top bar is not pinned.** It sits at the top of the page and scrolls away with the content. A round **back to top**
  button appears bottom-right once the page has scrolled.
- **Practice tab is a hub** ("dashboard-like") showing three things: Dashboard (your stats), Mock tests, and Practice (the
  modules).
- **Study tab** holds Fluent90's own study notes for each of the 22 modules, written by us, plus links to Pearson's
  official resources (option A of A/B/C).
- **Notes are typed data in the code** (approach A of A/B/C below), shared by the Study pages and the module pages.

## Goals

- One clear path: Practice hub → module page → question → result, and back.
- Every module has original, accurate study notes, readable offline.
- Existing practice, scoring, mock exam and dashboard behaviour unchanged.

## Non-goals

- No study-plan checklist or "studied" tracking (option C) — possible later.
- No video, no embedded third-party content, no new runtime dependency.
- No change to the mock exam screens (`/mock/:sessionId`), which stay flat like the real test.
- No change to scoring, storage or the AI provider code.

## Anti-goals (would make this a failure even if it works)

- Copying Pearson's (or any prep site's) text, questions or branding into the notes. Notes are our own words; facts
  (timings, scoring criteria) are checked against Pearson's free Test Taker Handbook and Score Guide and stated plainly.
- Stating exam facts we have not checked. If a figure cannot be confirmed from an official Pearson page, leave it out.
- Breaking existing links people may have saved (see Routes).

## Constraints (carried from the project)

- Outlined clay style, Ocean & Mint palette; text ≥ 4.5:1; focus visible; tap targets ≥ 44px; reduced motion respected
  (the back-to-top scroll is instant under reduced motion).
- No network requests added; external links open Pearson's site in a new tab with `rel="noopener noreferrer"` and are
  marked as external.
- "Not affiliated with Pearson" disclaimer stays in the footer.
- Works at 375px with no horizontal scroll, light and dark.

## Approaches considered (notes storage)

- **A. Typed notes in the code (chosen).** One entry per question type with fixed fields. Both Study and the module page
  read it; a test checks every type has every field and every link is an `https://` Pearson URL. No new dependency.
- **B. Markdown files per module.** Easier prose editing, but needs a Markdown renderer dependency and missing sections
  are not caught by the type checker.
- **C. Fetch notes at runtime.** Rejected: breaks offline use and the "sends nothing except to your AI provider" promise.

## Routes

| Path | Page |
|---|---|
| `/` | Home (unchanged content; its links updated) |
| `/practice` | **Practice hub** (new layout) |
| `/practice/:typeId` | **Module page** (new) |
| `/practice/:typeId/:questionId` | Practice screen (existing runner) for that question, e.g. `/practice/read-aloud/read-aloud-03` |
| `/study` | **Study overview** (new) |
| `/study/:typeId` | **Study notes** for one module (new) |
| `/dashboard`, `/mock`, `/settings` | unchanged pages, reached from the hub (Dashboard, Mock) or the bar (Settings) |
| `/mock/:sessionId` | mock exam, unchanged |

- *(Builder's call, from the review)* The path uses the question's **stable id**, not its position, so saved links never
  shift if questions are added or reordered; best scores are already keyed by id. The page still shows "Question 3 of 8".
- Old runner links `/practice/:typeId?q=<questionId>` redirect to `/practice/:typeId/<questionId>`. A bare
  `/practice/:typeId` (no `?q`) is the **module page** — intended. In-app links that mean "practise this type" (e.g.
  Dashboard weakest-types buttons) point to the module page.
- An unknown question id (in the path or `?q`) goes to the type's first question.
- Prev / Random / Next on the practice screen change the id in the path.
- The landing page's `/practice#section-<id>` catalogue links keep scrolling to that part on the hub.

## Pages

### Top bar
Same floating outlined card as now, but not `sticky`. Links: Home, Practice, Study, Settings. Practice stays highlighted
on `/practice/**`, `/dashboard` and `/mock`; Study on `/study/**`.

### Back to top button
Fixed bottom-right (above safe-area inset), outlined round `clay-btn`, arrow-up icon, accessible name "Back to top".
Hidden until the page has scrolled more than about one screen; hidden on the mock exam. Smooth scroll, instant under
reduced motion; moves focus to the skip-link target (`#main`) after scrolling.

### Practice hub (`/practice`)
Top to bottom:
1. Heading "Practice" and one line.
2. **Your progress** strip: overall estimate, four skill scores, streak (from the same `buildDashboard` data), with a
   link "Open dashboard" → `/dashboard`. Empty state: "Answer a question to see your scores here."
3. **Mock tests** strip: the four mock options (full, and one per part) as compact cards linking to `/mock`'s start
   actions, plus "Past reports" link. (Starting a mock still happens on `/mock`, which keeps its microphone notes.)
4. **Modules**: the existing three sections of question-type cards (badge, name, question count, best/average). Each
   card links to its **module page**, not the runner.

### Module page (`/practice/:typeId`)
1. Back link "All question types", section chip, title, badge.
2. **About this task** (from the notes): what it tests, the timing line, how it is scored — short, 3–5 lines.
   Link "Study notes" → `/study/:typeId`.
3. **Questions**: numbered list of the type's questions: number, a short title (first words of the prompt or the
   question's own title), difficulty chip, and the user's best score if attempted. Each row links to
   `/practice/:typeId/:n`. A "Start with question 1" primary button and "Random question" button above the list.
4. Not-ready types show the existing "not available" message instead of the list.

### Study overview (`/study`)
Heading, one-paragraph intro, then the three parts (Speaking & Writing, Reading, Listening), each listing its modules as
cards (badge, name, one-line "what it tests"). A **Official resources** box links to Pearson's free preparation pages
(Smart Prep / free practice, official practice tests, Test Taker Handbook and Score Guide page), each with one line on
what it offers and noting that Smart Prep needs a free myPTE account and that the Official Guide is paid.

### Study notes (`/study/:typeId`)
Sections, in order: What it tests (skills it counts towards, from `QUESTION_TYPES.skills`) · Timing · How it is scored ·
Method (numbered steps) · Common mistakes · Worked example (one Fluent90 question with a short walk-through of a good
answer) · Official resources (links). Buttons: "Practise this" → `/practice/:typeId`; next/previous module.

## Notes data

One entry per `QuestionTypeId`:

- `tests: string` — one line.
- `timing?: string` — one line, checked against Pearson's Handbook. *(Builder's call)* Optional: if a figure cannot be
  confirmed from an official Pearson page it is left out and the Timing section is not shown.
- `scoring: string[]` — criteria in plain words (e.g. content, oral fluency, pronunciation), checked against the Score
  Guide.
- `method: string[]` — 3–6 steps.
- `mistakes: string[]` — 2–4 items.
- `example: { questionId: string; walkthrough: string }` — must reference a real Fluent90 question id.
- `links: { label: string; url: string }[]` — Pearson pages only.

Tests: every type has an entry; no empty required fields; every `example.questionId` exists; every URL is `https://` on
`pearsonpte.com` (or `pearson.com`); no emoji.

## Settled after review (builder's calls)

- **Who writes the notes:** the builder writes all 22 entries in full (no placeholders), in original words, after
  reading Pearson's free Test Taker Handbook / Score Guide and preparation pages (fetched as web pages or PDFs). Each
  timing and scoring line must trace to one of those; anything unconfirmed is left out (see `timing?`).
- **Readiness:** all 22 types currently have questions. Study and notes cover all 22 regardless of readiness; the
  module page keeps its existing "not available" branch for safety. Module order for next/previous is
  `QUESTION_TYPES` order.
- **Hub data:** reuse existing logic — `buildDashboard` for the stats strip (extract a small shared component if the
  Dashboard's tiles can be reused as-is; no logic duplicated). The mock strip links to `/mock` (no deep-link), since
  `/mock` owns start actions and microphone notes.
- **Back to top:** the window is the scroller (no inner scroll container); the top bar loses `sticky`.

## Left to the builder

- Exact copy for intro lines and empty states (plain, short).
- How the question "short title" is derived per question kind.
- Whether the hub's mock strip deep-links straight to a start action or just to `/mock` (prefer deep link only if it
  needs no new state).
- Tour step text updates for the new tabs (Practice hub, Study).

## Testing

- Route tests: hub → module page → runner path; redirect from `?q=`; unknown question id.
- Top bar: four links in order, not sticky; Practice active on `/dashboard`.
- Back-to-top: appears after scroll, scrolls to top, has a name, absent on `/mock/:id`.
- Notes data test as above; Study pages render every section for one type.
- Existing suite stays green; browser pass at 375/1440, light and dark.
