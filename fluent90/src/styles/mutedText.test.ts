// Muted "meta" text must still meet 4.5:1: slate-400 on light and slate-500 on dark both fail
// after the cocoa remap, so the pair is slate-500 (light) / slate-400 (dark).
const sources = import.meta.glob(['../**/*.tsx', '!../**/*.test.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

it('scans the app sources', () => {
  expect(Object.keys(sources).length).toBeGreaterThan(30)
})

it.each(Object.entries(sources))('%s uses no failing muted-text pair', (_p, src) => {
  expect(src).not.toMatch(/dark:text-slate-500\b/)
  expect(src).not.toMatch(/(^|[\s"'`])text-slate-400\s[^"'`]*dark:text-slate-/m)
})
