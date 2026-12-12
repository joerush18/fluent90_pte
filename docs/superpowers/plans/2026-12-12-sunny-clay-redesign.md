# Sunny Playground Clay Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle Fluent90 app-wide in the "Sunny Playground" claymorphism look and replace Home with a landing page (hero, catalogue, progress demo, testimonials, enrolment CTA).

**Architecture:** Remap Tailwind's `slate` → warm cocoa and `indigo` → coral scales in `tailwind.config.ts` so the 36 files that hard-code those classes change at once; add a small clay component layer in `src/styles/index.css`; apply it to shared surfaces; rewrite `src/pages/Home.tsx` as the landing page.

**Tech Stack:** React 18, TS strict, Vite, Tailwind 3, React Router 7, Vitest + Testing Library. New deps: `@fontsource/fredoka`, `@fontsource/nunito`.

**Spec:** `docs/superpowers/specs/2026-12-12-sunny-clay-redesign-design.md`

All paths below are relative to `fluent90/`. Branch: `design/sunny-clay` (already created from `build/fluent90`). Run `npm ci` first (node_modules is absent in this folder).

## Global Constraints

- Palette: cream base `#FFF6E6`, card `#FFFDF8`, ink cocoa `#3A2A12`; accents coral `#FF7A59`, sunshine `#FFC93C`, sky `#3DB5FF`, leaf `#4ADE80`.
- Text contrast ≥ 4.5:1 (normal text), including white text on `indigo-600` / `indigo-700` fills and `slate-500` text on `slate-50` and white. Buttons with coral `#FF7A59` or sunshine `#FFC93C` fills use cocoa ink text.
- Visible focus rings everywhere; tap targets ≥ 44px (`h-11`) for primary actions.
- All clay motion and landing animations disabled under `prefers-reduced-motion: reduce`.
- SVG icons only, no emoji. No network font/image loads (fonts via `@fontsource`).
- Fonts: headings Fredoka 600/700, body Nunito 400/600/700; base 16px, line-height 1.5.
- Mock exam screens (`src/components/exam/*`, `src/pages/MockExam.tsx`) get no `clay*` classes.
- Question passages/answer areas (`src/questions/**`) get no `clay*` classes.
- Testimonials labelled exactly: `Sample quotes — illustrative, not real reviews`. Initials avatars, no real names or photos.
- Keep Home's existing privacy sentence verbatim (it starts `Practise all ${TYPE_COUNT} PTE Academic question types in your browser`).
- No changes to scoring, storage, content or route behaviour. `npx vitest run` and `npx tsc --noEmit` stay green.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Dark mode: every remapped `slate-8xx/9xx` and `indigo-*` dark variant must still read (≥ 4.5:1 for body text on `slate-950`). Test in Task 1 pins `slate-300` on `slate-950` and `indigo-400` on `slate-950`.
2. Progress demo with zero attempts or IndexedDB failure must show the labelled example, never a blank or crash. Tests in Task 3.
3. Reduced motion: clay press/bounce and bar fill animations off. Task 1 test asserts the CSS contains a `prefers-reduced-motion` block covering `.clay-btn`; Task 3 bars use `motion-safe:` classes only.
4. 375px width: landing sections and catalogue cards must not overflow horizontally (checked in Task 4 browser pass).
5. Catalogue links must land on the right picker section: `/practice#section-<id>` must scroll there. Test in Task 2.

---

### Task 1: Tokens — palette remap, fonts, clay kit

**Files:**
- Modify: `tailwind.config.ts`, `src/styles/index.css`, `src/main.tsx` (font imports), `package.json`
- Create: `src/styles/palette.ts`, `src/styles/palette.test.ts`

**Interfaces:**
- Produces: `PALETTE` in `src/styles/palette.ts` — `{ cocoa: Record<50|100|…|950, string>, coral: Record<50|…|950, string>, sun: string, sky: string, leaf: string, cream: string, card: string, ink: string }`, imported by `tailwind.config.ts` (`colors.slate = PALETTE.cocoa`, `colors.indigo = PALETTE.coral`, plus `sun`, `sky-clay`, `leaf`, `cream`, `ink`, `card` names) and `fontFamily.display = ['Fredoka', …]`, `fontFamily.sans = ['Nunito', …]`.
- Produces: `contrast(hexA: string, hexB: string): number` (WCAG ratio) exported from `src/styles/palette.ts`.
- Produces CSS classes: `.clay`, `.clay-sm`, `.clay-inset`, `.clay-btn` (+ `.clay-btn-coral`, `.clay-btn-sun`, `.clay-btn-ghost`), `.clay-chip`, all with `.dark` variants.

- [ ] **Step 1: Write failing tests** in `src/styles/palette.test.ts`:
  - `contrast('#FFFFFF', '#000000')` ≈ 21; `contrast('#FFFFFF','#FFFFFF')` = 1.
  - `cocoa[50]` is `#FFF6E6`-family cream (assert equals `PALETTE.cream`), `PALETTE.ink === '#3A2A12'`, `PALETTE.sun === '#FFC93C'`, coral `PALETTE.coral[400] === '#FF7A59'`.
  - ≥ 4.5 for: white on `coral[600]`, white on `coral[700]`, `cocoa[500]` on `cocoa[50]`, `cocoa[500]` on `#FFFFFF`, `cocoa[900]` on `cocoa[50]`, `PALETTE.ink` on `coral[400]`, `PALETTE.ink` on `PALETTE.sun`, `cocoa[300]` on `cocoa[950]`, `coral[400]` on `cocoa[950]`, `coral[600]` on `#FFFFFF` (link text).
  - Reads `src/styles/index.css` with `fs` and asserts it contains `.clay-btn`, `@media (prefers-reduced-motion: reduce)`, and that the reduced-motion block mentions `.clay-btn`.
- [ ] **Step 2:** `npx vitest run src/styles` → FAIL (module missing).
- [ ] **Step 3:** Implement `palette.ts` (scales chosen to pass the contrast tests; 50 = cream `#FFF6E6`, 950 = deep cocoa night), wire `tailwind.config.ts`, `npm i @fontsource/fredoka @fontsource/nunito`, import weights in `src/main.tsx`. In `index.css`: body `bg-slate-50 text-slate-900 font-sans dark:bg-slate-950`, headings `font-display`; clay layer — radius 24px (`.clay-sm` 16px), 3px border in a light warm tint, shadow pair e.g. `10px 10px 22px <warm tint .25>, -8px -8px 18px rgba(255,255,255,.9), inset -4px -4px 10px <tint .12>, inset 4px 4px 10px rgba(255,255,255,.9)`; `.clay-btn` pill, `min-height: 44px`, press = `translateY(2px)` + smaller shadow, `transition 200ms cubic-bezier(0.34,1.56,0.64,1)`; dark variants with low-contrast dark shadows; reduced-motion block sets `transition: none; transform: none` for `.clay-btn, .clay`. Retune `--series-*` / `--chart-*` vars for warm surfaces (keep 4 distinct hues).
- [ ] **Step 4:** `npx vitest run` → all pass (existing 282 + new); `npx tsc --noEmit` OK.
- [ ] **Step 5:** Commit `feat: Sunny Playground palette, fonts and clay kit`.

### Task 2: Shell and shared surfaces

**Files:**
- Modify: `src/components/layout/AppShell.tsx` (BrandMark coral→sun gradient with ink text; sidebar `bg-slate-100/70`, active nav item `clay-sm`), `src/pages/PracticePicker.tsx` (type cards `clay-sm`, hash scroll), `src/pages/Dashboard.tsx` (`card` const → `clay`), `src/pages/Settings.tsx` (panels → `clay`), `src/pages/MockHome.tsx` (option cards → `clay`), `src/components/results/ResultPanel.tsx` (outer panel `clay-sm`), `src/components/onboarding/*` (tour card `clay`), `src/pages/NotFound.tsx`.
- Test: `src/pages/PracticePicker.test.tsx`, `src/pages/MockExam.test.tsx` (or a new `src/components/exam/noClay.test.tsx`)

**Interfaces:**
- Consumes: Task 1 classes.
- Produces: PracticePicker scrolls to `document.getElementById(location.hash.slice(1))` on mount when `location.hash` is set (section heading ids already `section-<id>`; scroll the heading's `section`).

- [ ] **Step 1: Failing tests:**
  - PracticePicker rendered in `MemoryRouter initialEntries={['/practice#section-reading']}` calls `Element.prototype.scrollIntoView` (mock it) on the element with id `section-reading`.
  - Rendering each exam component used by MockExam (ExamShell with a child, SectionIntro, BreakScreen, ConfirmNext) → `container.querySelector('[class*="clay"]')` is `null`.
- [ ] **Step 2:** Run → scroll test FAILS.
- [ ] **Step 3:** Apply clay classes per Files; add the hash-scroll `useEffect` (`behavior: 'smooth'` only when `matchMedia('(prefers-reduced-motion: reduce)')` is false). Replace ad-hoc `shadow-sm` button styles on primary actions with `clay-btn clay-btn-coral` where they are standalone CTAs (keep form controls plain). Do not touch `src/questions/**` or exam files.
- [ ] **Step 4:** `npx vitest run` and `npx tsc --noEmit` green.
- [ ] **Step 5:** Commit `feat: clay surfaces across shell, picker, dashboard and settings`.

### Task 3: Landing page

**Files:**
- Modify: `src/pages/Home.tsx`, `src/pages/Home.test.tsx`
- Create: `src/components/landing/ProgressDemo.tsx`, `src/components/landing/landingContent.ts`

**Interfaces:**
- Consumes: `listAttempts()` (`src/storage/attempts.ts`), `buildDashboard(attempts, now)` (`src/pages/Dashboard.tsx` — export already exists; returns `{ estimate: ScoreEstimate | null, streak, windowCount, … }`), `SECTIONS` (`src/domain/sections.ts`), `QUESTION_TYPES`, `SKILLS` (`src/mock/estimate.ts`).
- Produces: `EXAMPLE_PROGRESS: { overall: number; skills: Record<Skill, number>; streak: number }` = `{ overall: 64, skills: { speaking: 61, writing: 66, reading: 70, listening: 58 }, streak: 4 }`; `TESTIMONIALS: { initials: string; role: string; quote: string }[]` (3 items, original wording); `TESTIMONIAL_LABEL = 'Sample quotes — illustrative, not real reviews'` — all in `landingContent.ts`.
- `ProgressDemo()` — loads attempts; state `loading | real(estimate, streak) | example`; shows ring (overall), 4 skill bars (10–90 scale), streak line. Example state shows heading badge `Example progress — yours appears after your first answer`.

Section order and copy (from spec): hero (h1 `Fluent90`, eyebrow `PTE Academic practice`, kept privacy sentence, CTAs `Start practising free` → `/practice` [`clay-btn-coral`], `Take a mock test` → `/mock` [`clay-btn-ghost`], `Take the tour` button, aria-hidden blobs) → catalogue (h2 `Explore the course`, one card per `SECTIONS` entry: title as h3, blurb, `N question types`, first 3 type labels, link `/practice#section-<id>`) → progress demo (h2 `Track your progress`) → testimonials (h2 `What practice feels like`, label line) → enrolment band (h2 `Start your PTE practice today`, `bg-sun`, button `Start practising free`, line `No account. Your progress stays in this browser.`) → `How scoring works` block (kept copy + `Active:` line + `Choose AI provider` link) → footer.

- [ ] **Step 1: Failing tests** in `Home.test.tsx` (mock `../storage/attempts` `listAttempts`):
  - h1 `Fluent90`; text `/all 22 PTE Academic question types/i`; two links named `Start practising free` both `href="/practice"`; `Take a mock test` → `/mock`.
  - Catalogue: h3 `Speaking & Writing`, `Reading`, `Listening`, each inside a link with href `/practice#section-speaking-writing` / `#section-reading` / `#section-listening`; text `/\d+ question types/` appears 3 times.
  - `listAttempts` resolves `[]` → `await findByText(/Example progress/)`; also shows `64`.
  - `listAttempts` rejects → still `findByText(/Example progress/)`.
  - `listAttempts` resolves attempts (build 2 scored non-auto attempts with fixture from `Dashboard.test.tsx`) → `Example progress` absent and a real overall number shown.
  - Testimonials: `getByText('Sample quotes — illustrative, not real reviews')`; exactly 3 `figure` elements in the testimonials section.
  - Keeps existing assertions: `Gemini, Groq (with Whisper) or Ollama`, `basic scoring (no AI)`, active provider `Groq`.
  - No emoji: `document.body.textContent` does not match `/\p{Extended_Pictographic}/u`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Bars: `motion-safe:transition-[width] motion-safe:duration-700`. Ring: SVG circle with `stroke-dasharray` (aria-label `Overall estimate N of 90`). Blobs `aria-hidden` and `motion-safe:animate-…` only.
- [ ] **Step 4:** `npx vitest run`, `npx tsc --noEmit`, `npm run build` green.
- [ ] **Step 5:** Commit `feat: playful clay landing page`.

### Task 4: Visual verification

- [ ] **Step 1:** Start the dev server (`.claude/launch.json` config `fluent90` if present, else `npm run dev -- --port 5180`), open `/`, `/practice`, `/dashboard`, `/settings`, `/mock` at 375px and 1440px, light and dark. Check: no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`), focus ring visible on Tab, no console errors, mock exam start screen flat.
- [ ] **Step 2:** Fix anything found; re-run `npx vitest run` and `npx tsc --noEmit`; commit `fix: visual polish from browser pass` if changes.
- [ ] **Step 3:** Save screenshots over `docs/screenshot-home.png` and add `docs/screenshot-landing-mobile.png`; commit `docs: new screenshots`.
