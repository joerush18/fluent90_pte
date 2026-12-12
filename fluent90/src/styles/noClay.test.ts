// The mock exam must stay flat and exam-like, and question passages calm:
// no clay classes in exam screens or question views.
const sources = {
  ...import.meta.glob('../components/exam/*.tsx', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../pages/MockExam.tsx', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../questions/**/*.tsx', { query: '?raw', import: 'default', eager: true }),
} as Record<string, string>

it('finds the exam and question sources', () => {
  expect(Object.keys(sources).length).toBeGreaterThan(10)
})

it.each(Object.entries(sources).filter(([p]) => !p.includes('.test.')))('%s has no clay classes', (_path, src) => {
  expect(src).not.toMatch(/\bclay(-[a-z]+)*\b/)
})
