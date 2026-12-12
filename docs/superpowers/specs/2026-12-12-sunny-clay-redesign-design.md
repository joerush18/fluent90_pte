# Fluent90 "Sunny Playground" clay redesign — design

Date: 2026-12-12 · Builds on: `2026-12-11-pte-practice-platform-design.md` · Guidance: UI/UX Pro Max skill data (nextlevelbuilder/ui-ux-pro-max-skill, read as data, script not run)

## Intent

Restyle Fluent90 into a playful, vibrant claymorphism look ("Sunny Playground") and replace Home with a landing page that sells the app: course catalogue preview, progress-tracking demo, student testimonials and an enrolment call to action. Same purposes as before: a portfolio piece recruiters will open, and a tool the owner actually practises with.

## Goals

- App-wide new look (scope B): shell, Home/landing, practice picker, dashboard, settings, result panels, onboarding tour.
- New landing page at `/` with: hero, course catalogue preview, progress demo, testimonials, enrolment CTA, footer.
- Follows UI/UX Pro Max rules: text contrast ≥ 4.5:1, visible focus rings, tap targets ≥ 44px, `prefers-reduced-motion` respected, SVG icons (no emoji), responsive at 375 / 768 / 1024 / 1440px, no horizontal scroll.

## Non-goals / anti-goals

- No change to scoring, storage, question content, routes' behaviour or the mock-exam rules.
- Mock exam stays flat and exam-like: no clay shadows, bounce or decorations on `/mock/exam` screens (warm neutrals from the palette swap are fine).
- Question screens keep a calm, readable centre: passages, timers and answer areas get no puffy shadows; only their surrounding chrome changes.
- No fake reviews presented as real (see Testimonials). No network font or image loads (local-first promise).
- Failure even if it "works": long passages hard to read, low-contrast coral text, motion that ignores reduced-motion, tests broken.

## Approaches (chosen: A)

- **A. Swap the palette at the source, then add clay pieces — chosen.** Redefine Tailwind's `slate` (→ warm cocoa neutrals) and `indigo` (→ coral) in `tailwind.config.ts`, so all 36 files that hard-code those classes turn Sunny at once; add reusable clay classes and apply them to key surfaces; build the landing page. Small diff, low risk.
- B. Named semantic tokens (`surface`, `ink`, `primary`) replacing every colour class in 36 files. Cleaner system, ~3× the change and more visual-regression risk. Not chosen.

## Design decisions

**Palette (Sunny Playground).** Cream base `#FFF6E6`, card `#FFFDF8`, ink cocoa `#3A2A12`. Accents: coral `#FF7A59`, sunshine `#FFC93C`, sky `#3DB5FF`, leaf `#4ADE80`. `slate-50…950` becomes a warm cocoa scale (50 ≈ cream, 950 ≈ deep cocoa night); `indigo-50…950` becomes a coral scale. Other accent families already used (violet, sky, emerald, amber, rose) stay Tailwind defaults. Buttons on coral/sun fills use cocoa ink text (white on `#FF7A59` fails 4.5:1). Chart series CSS variables are retuned for the warm surfaces and re-checked for contrast.

**Clay kit** (in `src/styles/index.css` as `@layer components`): `.clay` (card: radius 24px, 3px soft border, outer + inner shadow pair), `.clay-sm`, `.clay-inset` (pressed wells, progress tracks), `.clay-btn` (pill, coloured fill, inner highlight, press = translate + shadow shrink over 200ms with a soft-bounce easing), `.clay-chip`. Shadows tinted with the warm accent, never grey. All motion disabled under `prefers-reduced-motion`.

**Type.** Headings Fredoka (600/700), body Nunito (400/600/700) — the skill's "Playful Creative" pairing — self-hosted via `@fontsource` packages, not Google Fonts. Base 16px, line-height 1.5.

**Dark mode.** Kept, as a warm "cocoa night" (falls out of the `slate` remap); clay shadows switch to darker, lower-contrast pairs. (Skill discourages dark modes for edu; kept because the app already has the toggle — owner's call to drop later.)

**Icons.** Inline SVG paths (as the app does now); no emoji, no new icon dependency.

**Landing page sections (in order).**
1. Nav (existing shell) + hero: headline, one-line value ("All 22 PTE Academic question types · free · no sign-up"), primary CTA "Start practising free", secondary "Take a mock test", tour link; decorative clay blobs (aria-hidden).
2. Course catalogue preview: three clay cards matching the real test's parts — Speaking & Writing, Reading, Listening — each with icon, number of question types, 2–3 example type names, and a link to that part of the practice picker (`/practice#section-<id>`). (Builder's call: the app groups types by test part, not by the four skills; the progress demo still shows all four skills.)
3. Progress-tracking demo: a clay panel showing a progress ring (overall estimate), four skill bars and a small streak row. If the user has real attempts, show their numbers; otherwise show a clearly labelled example ("Example progress — yours appears after your first answer"). Bars animate in once (static under reduced motion).
4. Testimonials: three clay quote cards, explicitly labelled "Sample quotes — illustrative, not real reviews", with initials avatars (no photos, no real names). Meant to be replaced with real quotes later.
5. Enrolment CTA: a big sunshine clay band — "Start your PTE practice today" — "Start practising free" button (no account exists; "enrol" = start now), plus "No account. Your progress stays in this browser."
6. "How scoring works" note (kept from current Home, restyled) and footer.

Copy keeps the existing honest privacy wording from Home.

## Constraints

- Existing 282 tests and `tsc` must stay green; Home tests updated for the new page.
- Work on a new branch `design/sunny-clay` cut from `build/fluent90` (not yet merged to main).
- Original copy and art only; no APEUni / Language Academy / Pearson branding.

## Left to the builder

Exact shade steps of the cocoa and coral scales (within the contrast rule), shadow pixel values, blob shapes, which secondary surfaces get `.clay` vs `.clay-sm`, and testimonial wording.
