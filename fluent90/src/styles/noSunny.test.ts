// The rejected Sunny Playground colours were removed from the theme; any class still
// using them renders unstyled, so none may remain.
const sources = import.meta.glob(['../**/*.tsx', '!../**/*.test.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

it('scans the app sources', () => {
  expect(Object.keys(sources).length).toBeGreaterThan(30)
})

it.each(Object.entries(sources))('%s uses no Sunny Playground class names', (_p, src) => {
  expect(src).not.toMatch(/\b(clay-btn-coral|clay-band-sun|clay-btn-sun|coral-\d|bg-sun\b|sky-clay|bg-leaf|cocoa-\d|bg-cream|text-ink\/)/)
})
