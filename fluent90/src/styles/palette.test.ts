import css from './index.css?raw'
import { contrast, PALETTE } from './palette'

const { cocoa, coral } = PALETTE

describe('contrast', () => {
  it('computes WCAG ratios', () => {
    expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21, 1)
    expect(contrast('#FFFFFF', '#FFFFFF')).toBe(1)
  })
})

describe('Sunny Playground palette', () => {
  it('uses the spec colours', () => {
    expect(cocoa[50]).toBe(PALETTE.cream)
    expect(PALETTE.cream).toBe('#FFF6E6')
    expect(PALETTE.card).toBe('#FFFDF8')
    expect(PALETTE.ink).toBe('#3A2A12')
    expect(PALETTE.sun).toBe('#FFC93C')
    expect(PALETTE.sky).toBe('#3DB5FF')
    expect(PALETTE.leaf).toBe('#4ADE80')
    expect(coral[400]).toBe('#FF7A59')
  })

  it.each([
    ['white on coral-600', '#FFFFFF', coral[600]],
    ['white on coral-700', '#FFFFFF', coral[700]],
    ['cocoa-500 on cocoa-50', cocoa[500], cocoa[50]],
    ['cocoa-500 on white', cocoa[500], '#FFFFFF'],
    ['cocoa-500 on card', cocoa[500], PALETTE.card],
    ['cocoa-900 on cocoa-50', cocoa[900], cocoa[50]],
    ['ink on coral-400', PALETTE.ink, coral[400]],
    ['ink on sun', PALETTE.ink, PALETTE.sun],
    ['cocoa-300 on cocoa-950', cocoa[300], cocoa[950]],
    ['cocoa-400 on cocoa-950', cocoa[400], cocoa[950]],
    ['coral-400 on cocoa-950', coral[400], cocoa[950]],
    ['coral-600 link on white', coral[600], '#FFFFFF'],
    ['coral-600 link on cocoa-50', coral[600], cocoa[50]],
    ['cocoa-400 muted on cocoa-900', cocoa[400], cocoa[900]],
    ['cocoa-400 muted on dark clay card', cocoa[400], '#2A1F10'],
  ])('%s meets 4.5:1', (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('clay kit CSS', () => {
  it('defines the clay classes', () => {
    for (const cls of ['.clay', '.clay-sm', '.clay-inset', '.clay-btn', '.clay-btn-coral', '.clay-btn-sun', '.clay-btn-ghost', '.clay-chip'])
      expect(css).toContain(cls)
  })
  it('keeps the focus outline visible on the sunshine band in dark mode', () => {
    expect(css).toMatch(/\.dark \.clay-band-sun \.clay-btn:focus-visible\s*\{\s*outline-color:\s*#3a2a12/)
  })
  it('turns clay motion off under reduced motion', () => {
    const i = css.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(i).toBeGreaterThan(-1)
    expect(css.slice(i, i + 400)).toContain('.clay-btn')
  })
})
