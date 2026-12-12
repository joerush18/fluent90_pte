# Fluent90 "Outlined Clay" redesign — design

Date: 2026-12-12 · Replaces the look of: `2026-12-12-sunny-clay-redesign-design.md` (owner rejected it: "looks really bad") · Reference: the UI/UX Pro Max educational-platform demo (style only; no copied text, names or branding) · Mockup: `.superpowers/brainstorm/65275-1797048681/content/outlined-clay.html` (approved direction)

## Intent

Same goals as the Sunny Playground spec (app-wide restyle + landing page with hero, catalogue, progress demo, labelled sample testimonials, enrolment CTA), in a crisper, modern "outlined clay" style matching the reference: white cards with thick dark outlines and hard offset shadows, pastel accents, cool slate ink — in the "Ocean & Mint" palette the owner chose (blue primary, mint accent) instead of the reference's green.

## Decisions

- **Keep the sidebar** (owner's choice), restyled: white panel with a 3px ink right border; active item is an outlined pill with pastel-blue fill and hard shadow.
- **Palette — "Ocean & Mint"** (owner picked D from four options). Ink/outline `#2D3748`; page white; band `#EFF6FF`; cream band for testimonials replaced by `#F0FDF4` (mint tint); primary blue `#2563EB` (white text 5.2:1; hover `#1D4ED8`); accent mint `#34D399`; pastels: blue `#BFDBFE`, mint `#A7F3D0`, lemon `#FDE68A`, pink `#FBCFE8`. Tailwind `slate` → back to Tailwind's default slate (cool, already contrast-safe); `indigo` → Tailwind's default `blue` scale (600 `#2563EB`, 700 `#1D4ED8`), so existing white-on-indigo-600 text stays ≥ 4.5:1.
- **Primary buttons:** blue `#2563EB` with white text. Buttons on mint, lemon or pastel fills use ink text.
- **Component kit** (replaces the soft clay kit, same class names so call sites don't change): `.clay` = white, 3px ink border, radius 24px, `6px 6px 0 ink` + `inset 0 -4px 0 rgba(0,0,0,.08)`; `.clay-sm` = radius 16px, `4px 4px 0 ink`; `.clay-btn` = radius 16px, 3px ink border, `4px 4px 0 ink`, hover lifts (-2px, shadow 6px), active presses (+3px, shadow 1px), 150ms; `.clay-btn-coral` renamed `.clay-btn-primary` (blue, white text), `.clay-btn-ghost` = white, new `.clay-btn-mint`; `.clay-chip` = outlined pill (2–3px ink border); `.clay-inset` = outlined track. `.clay-band-sun` becomes the blue CTA band (`.clay-band`).
- **Dark mode** kept: surfaces `#1A202C`/`#2D3748`, outlines and hard shadows switch to near-black `#0B0F19` with a light outline `#A0AEC0` so edges stay visible; text ≥ 4.5:1.
- **Landing page:** same sections and copy as now, re-laid-out like the mockup: hero two-column (headline with blue accent line, pill eyebrow, two buttons, three stats "22 question types · 140 practice questions · 10–90 score estimate", floating progress card with ring + two bars + "Continue practising" and two outlined icon badges); catalogue cards with outlined icon tiles, type count and time, outlined tags; testimonials on a mint-tint band; CTA as an outlined white card on a pastel-blue band with tick list. Keep the privacy sentence verbatim in the hero.
- **Unchanged:** mock exam and question views stay flat (no clay classes; guard test stays), all behaviour, scoring, storage. Contrast test, muted-text test, reduced-motion rules stay and are updated to the new values.

## Approach

Reuse the palette-remap mechanism and component class layer from the Sunny branch (approach A, already approved): change values in `palette.ts`, rewrite the kit in `index.css`, adjust call sites where class names change, re-lay-out `Home.tsx` and restyle `AppShell.tsx`. New branch `design/outlined-clay` from `design/sunny-clay` (keeps its tests and fixes; the Sunny branch stays as-is).

## Left to the builder

Exact intermediate shades of the two scales (within the contrast tests), which secondary surfaces get `.clay` vs `.clay-sm`, icon shapes.

## Update (2026-12-12): floating top bar

At the owner's request the sidebar was replaced by a floating top bar: an outlined card pinned to the top while scrolling, with the logo on the left, the five links in the middle (current page as an outlined pastel-blue pill) and the theme button on the right. On phones the links become a swipeable row inside the bar that scrolls to the current page. The Pearson disclaimer moved to a page footer.
