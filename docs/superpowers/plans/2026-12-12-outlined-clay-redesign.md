# Outlined Clay (Ocean & Mint) Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the rejected Sunny Playground look with the approved "outlined clay" style in the Ocean & Mint palette, app-wide, keeping the sidebar and re-laying-out the landing page like the approved mockup.

**Architecture:** Same mechanism as the Sunny branch: palette values in `src/styles/palette.ts` feed `tailwind.config.ts` (`slate` → Tailwind default slate, `indigo` → Tailwind default blue); the component layer in `src/styles/index.css` keeps the `.clay*` class names but changes to thick ink outlines + hard offset shadows; call sites that used Sunny-only names (`coral-*`, `sun`, `sky-clay`, `leaf`, `clay-btn-coral`, `clay-band-sun`) move to the new names.

**Tech Stack:** React 18, TS strict, Vite, Tailwind 3, Vitest. Fonts unchanged (`@fontsource` Fredoka + Nunito).

**Spec:** `docs/superpowers/specs/2026-12-12-outlined-clay-redesign-design.md` · Approved mockup (layout reference): `.superpowers/brainstorm/65275-1797048681/content/outlined-clay.html`

Paths relative to `fluent90/`. Branch `design/outlined-clay` (exists, cut from `design/sunny-clay`).

## Global Constraints

- Ink/outline `#2D3748`; page white; band `#EFF6FF`; mint band `#F0FDF4`; primary blue `#2563EB` (hover `#1D4ED8`); accent mint `#34D399`; pastels blue `#BFDBFE`, mint `#A7F3D0`, lemon `#FDE68A`, pink `#FBCFE8`.
- `slate` = Tailwind default slate; `indigo` = Tailwind default blue.
- Primary buttons: blue `#2563EB` with white text; buttons on mint/lemon/pastel fills use ink text.
- Kit: `.clay` white, 3px ink border, radius 24px, `6px 6px 0 #2D3748` + `inset 0 -4px 0 rgba(0,0,0,.08)`; `.clay-sm` radius 16px, `4px 4px 0` ink; `.clay-btn` radius 16px, 3px ink border, `4px 4px 0` ink, hover translate(-2px,-2px) + 6px shadow, active translate(3px,3px) + 1px shadow, 150ms; `.clay-btn-primary` (blue, white text), `.clay-btn-ghost` (white), `.clay-btn-mint` (mint `#A7F3D0`, ink text); `.clay-chip` outlined pill; `.clay-inset` outlined track; `.clay-band` CTA band.
- Dark mode: surfaces `#1A202C`/`#2D3748`, hard shadow `#0B0F19`, outline `#A0AEC0`; text ≥ 4.5:1.
- All text ≥ 4.5:1; focus visible; tap targets ≥ 44px; reduced motion disables lift/press transitions and landing animations.
- No clay classes in `src/components/exam/*`, `src/pages/MockExam.tsx`, `src/questions/**` (existing guard test stays).
- Keep: hero privacy sentence verbatim; testimonial label `Sample quotes — illustrative, not real reviews`; no emoji; no network fonts.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Dark mode outlines: cards must keep a visible edge on dark surfaces (outline `#A0AEC0` ≥ 3:1 against `#1A202C`) — pinned in Task 1 palette test.
2. Leftover Sunny names (`coral-`, `bg-sun`, `sky-clay`, `leaf`, `clay-btn-coral`, `clay-band-sun`, `text-ink` on removed colours) silently produce unstyled elements — Task 2 adds a source-scan test that none remain.
3. Focus ring on blue primary buttons in the blue band must stay visible in both themes — Task 1 CSS test asserts `.clay-btn:focus-visible` outline uses ink and dark-mode uses `#A0AEC0`.
4. 375px: hero two-column must stack; stats row must wrap — Task 3 browser pass (`scrollWidth <= innerWidth`).
5. Progress card with real data where some skills are null must show "—" and an empty bar, not NaN — existing ProgressDemo logic; Task 3 test keeps the real-data case and adds a null-skill assertion.

---

### Task 1: Palette and outlined kit

**Files:** Modify `src/styles/palette.ts`, `src/styles/palette.test.ts`, `tailwind.config.ts`, `src/styles/index.css`.

**Interfaces:**
- Produces `PALETTE = { slate: <tailwind default slate scale>, blue: <tailwind default blue scale>, ink: '#2D3748', band: '#EFF6FF', mintBand: '#F0FDF4', primary: '#2563EB', primaryHover: '#1D4ED8', mint: '#34D399', pastelBlue: '#BFDBFE', pastelMint: '#A7F3D0', lemon: '#FDE68A', pink: '#FBCFE8', darkSurface: '#1A202C', darkRaised: '#2D3748', darkShadow: '#0B0F19', darkOutline: '#A0AEC0' }` and keeps `contrast()`.
- Tailwind colours: `slate`, `indigo` (= blue), `ink`, `band`, `mint-band`, `primary`, `mint`, `pastel-blue`, `pastel-mint`, `lemon`, `pink-pastel`. Remove `cocoa`, `coral`, `cream`, `card`, `sun`, `sky-clay`, `leaf`.
- CSS classes per Global Constraints.

- [ ] **Step 1:** Rewrite `palette.test.ts`: spec values equal (each constant above); ≥ 4.5 for white on `primary`, white on `primaryHover`, `ink` on `pastelMint`, `ink` on `lemon`, `ink` on `pastelBlue`, `ink` on white, `slate[500]` on white, `slate[500]` on `band`, `slate[300]` on `darkSurface`, `slate[400]` on `darkSurface`, `slate[400]` on `darkRaised`, `blue[400]` on `darkSurface`; ≥ 3 for `darkOutline` on `darkSurface`. CSS tests: classes `.clay`, `.clay-sm`, `.clay-inset`, `.clay-btn`, `.clay-btn-primary`, `.clay-btn-ghost`, `.clay-btn-mint`, `.clay-chip`, `.clay-band` present; `.clay` rule contains `6px 6px 0` and `3px solid`; reduced-motion block mentions `.clay-btn`; `.clay-btn:focus-visible` uses `#2d3748` outline and `.dark .clay-btn:focus-visible` uses `#a0aec0`; CSS does not contain `clay-btn-coral` or `clay-band-sun`.
- [ ] **Step 2:** `npx vitest run src/styles` → FAIL.
- [ ] **Step 3:** Implement palette (import scales from `tailwindcss/colors`), config, kit (light + `.dark` variants: dark `.clay` bg `#1A202C`, border `#A0AEC0`, shadow `6px 6px 0 #0B0F19`). Body: `bg-white text-slate-900 dark:bg-slate-950`.
- [ ] **Step 4:** `npx vitest run src/styles` → PASS (other suites may fail on removed colour names until Task 2; run `npx tsc --noEmit` → OK).
- [ ] **Step 5:** Commit `feat: Ocean & Mint palette and outlined clay kit`.

### Task 2: Call sites and sidebar

**Files:** Modify `src/components/layout/AppShell.tsx`, `src/pages/Dashboard.tsx`, `src/pages/NotFound.tsx`, `src/components/landing/ProgressDemo.tsx`; create `src/styles/noSunny.test.ts`.

- [ ] **Step 1:** `noSunny.test.ts` scans all non-test `src/**/*.tsx` via `import.meta.glob(..., { query: '?raw' })` and asserts none match `/\b(clay-btn-coral|clay-band-sun|coral-\d|bg-sun|sky-clay|bg-leaf|cocoa-\d|bg-cream|text-ink\/)/` and that ≥ 30 files were scanned. (`src/content/**` is `.ts`, not scanned.)
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Replace: `clay-btn-coral` → `clay-btn-primary`; Dashboard overall tile → `clay-sm !bg-pastel-blue text-ink` (label/meta `text-slate-700`); BrandMark → `rounded-xl border-[3px] border-ink bg-pastel-blue text-ink` + `shadow-[3px_3px_0_#2D3748]`; sidebar `aside` → `bg-white border-r-[3px] border-ink dark:bg-slate-900 dark:border-slate-500` (mobile: `border-b-[3px]`); active nav item → `clay-sm !bg-pastel-blue font-bold text-ink`; inactive hover `hover:bg-band`. ProgressDemo bar fills: speaking `bg-indigo-500`, writing `bg-mint`, reading `bg-lemon`, listening `bg-pink-pastel`, each with `border-r-[3px] border-ink`; ring stroke `stroke-indigo-600`, track `stroke-slate-200`; bar track `clay-inset`.
- [ ] **Step 4:** `npx vitest run` → all PASS except Home tests that assert removed class `clay-band-sun` (fixed in Task 3); `npx tsc --noEmit` OK.
- [ ] **Step 5:** Commit `feat: outlined sidebar, dashboard and shared call sites`.

### Task 3: Landing page layout

**Files:** Modify `src/pages/Home.tsx`, `src/pages/Home.test.tsx`, `src/components/landing/ProgressDemo.tsx` (add `compact?: boolean` prop: shows ring + speaking & reading bars + "Continue practising" link to `/practice`).

**Interfaces:** `ProgressDemo({ compact }: { compact?: boolean })`.

Layout (mockup): hero `bg-band` full-bleed band inside main (negative margins to page padding) with two columns `lg:grid-cols-[1.1fr_.9fr]`, stacks below `lg`: left = eyebrow `clay-chip !bg-pastel-mint` "All 22 PTE Academic question types", h1 `Fluent90` (kept for tests/a11y) followed by display line "Practise PTE. **Score higher.** Enjoy it." (accent `text-indigo-700`), privacy sentence, buttons `Start practising free` (`clay-btn clay-btn-primary`) + `Take a mock test` (`clay-btn clay-btn-mint`) + tour link, stats row (`22` question types, `allQuestions().length` practice questions (from `src/content`, currently 140), `10–90` score estimate) that wraps; right = `ProgressDemo compact` with two absolutely positioned outlined icon badges (pink target, lemon mic, `aria-hidden`). Catalogue: pill eyebrow `The course`, h2 `Explore the course` kept, cards `clay` with icon tile (`border-[3px] border-ink` + pastel fill per part: pink / pastel-blue / pastel-mint), type count + `~N min` (S&W 77, Reading 30, Listening 43), tags `clay-chip`. Progress section: keep full `ProgressDemo` + copy (h2 `Track your progress`). Testimonials on `bg-mint-band` full-bleed band, cards `clay`, label unchanged. CTA: `clay-band` (`bg-pastel-blue` full-bleed) holding a `clay` white card: h2 `Start your PTE practice today`, `Start practising free` primary button, tick list `No account needed` / `Progress stays in this browser`. Scoring block + footer as now (remove the duplicate Pearson line from the landing footer; the shell already shows it).

- [ ] **Step 1:** Update tests: band test → section of h2 `Start your PTE practice today` has class `clay-band`; add: hero shows `22`, `question types`, `10–90`; `ProgressDemo` compact renders a link `Continue practising` → `/practice`; real-data case (reading-only attempts) shows `—` for Speaking and no `NaN` in `document.body.textContent`; text `No account. Your progress stays in this browser.` replaced by ticks `No account needed` and `Progress stays in this browser` (update the existing assertion); footer test: `getAllByText(/not affiliated with Pearson/i)` length ≤ 1 within `main`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement per layout above.
- [ ] **Step 4:** `npx vitest run`, `npx tsc --noEmit`, `npm run build` → green.
- [ ] **Step 5:** Commit `feat: outlined landing page`.

### Task 4: Browser pass and docs

- [ ] **Step 1:** Dev server (`.claude/launch.json` `fluent90`); check `/`, `/practice`, `/dashboard`, `/settings`, `/mock`, `/practice/read-aloud` at 1440 and 375, light and dark: no horizontal scroll, visible card edges in dark, focus ring on Tab, no console errors, exam flat.
- [ ] **Step 2:** Fix findings; re-run suite + tsc; commit `fix: visual polish from browser pass`.
- [ ] **Step 3:** Replace `docs/screenshot-landing.jpg`, `docs/screenshot-landing-mobile.jpg`; update README design paragraph to "Outlined clay" in Ocean & Mint; commit `docs: outlined clay screenshots`.
