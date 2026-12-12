import css from './index.css?raw'
import { contrast, PALETTE } from './palette'

const P = PALETTE
const { slate, blue } = P

describe('contrast', () => {
  it('computes WCAG ratios', () => {
    expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21, 1)
    expect(contrast('#FFFFFF', '#FFFFFF')).toBe(1)
  })
})

describe('Ocean & Mint palette', () => {
  it('uses the spec colours', () => {
    expect(P.ink).toBe('#2D3748')
    expect(P.band).toBe('#EFF6FF')
    expect(P.mintBand).toBe('#F0FDF4')
    expect(P.primary).toBe('#2563EB')
    expect(P.primaryHover).toBe('#1D4ED8')
    expect(P.mint).toBe('#34D399')
    expect(P.pastelBlue).toBe('#BFDBFE')
    expect(P.pastelMint).toBe('#A7F3D0')
    expect(P.lemon).toBe('#FDE68A')
    expect(P.pink).toBe('#FBCFE8')
    expect(P.darkSurface).toBe('#1A202C')
    expect(P.darkRaised).toBe('#2D3748')
    expect(P.darkShadow).toBe('#0B0F19')
    expect(P.darkOutline).toBe('#A0AEC0')
    expect(blue[600].toLowerCase()).toBe('#2563eb')
  })

  it.each([
    ['white on primary', '#FFFFFF', P.primary],
    ['white on primary hover', '#FFFFFF', P.primaryHover],
    ['ink on pastel mint', P.ink, P.pastelMint],
    ['ink on lemon', P.ink, P.lemon],
    ['ink on pastel blue', P.ink, P.pastelBlue],
    ['ink on white', P.ink, '#FFFFFF'],
    ['slate-500 on white', slate[500], '#FFFFFF'],
    ['slate-600 on band (muted text on bands is slate-600)', slate[600], P.band],
    ['slate-600 on mint band', slate[600], P.mintBand],
    ['slate-300 on dark surface', slate[300], P.darkSurface],
    ['slate-400 on dark surface', slate[400], P.darkSurface],
    ['slate-400 on dark raised', slate[400], P.darkRaised],
    ['blue-400 on dark surface', blue[400], P.darkSurface],
  ])('%s meets 4.5:1', (_n, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps card edges visible in dark mode (3:1)', () => {
    expect(contrast(P.darkOutline, P.darkSurface)).toBeGreaterThanOrEqual(3)
  })
})

describe('outlined kit CSS', () => {
  it('defines the kit classes', () => {
    for (const cls of ['.clay', '.clay-sm', '.clay-inset', '.clay-btn', '.clay-btn-primary', '.clay-btn-ghost', '.clay-btn-mint', '.clay-chip', '.clay-band'])
      expect(css).toContain(cls)
  })
  it('draws thick outlines with hard offset shadows', () => {
    const rule = css.slice(css.indexOf('.clay {'), css.indexOf('}', css.indexOf('.clay {')))
    expect(rule).toContain('3px solid')
    expect(rule).toContain('6px 6px 0')
  })
  it('uses visible focus outlines in both themes', () => {
    expect(css).toMatch(/\.clay-btn:focus-visible\s*\{[^}]*#2d3748/)
    expect(css).toMatch(/\.dark \.clay-btn:focus-visible\s*\{[^}]*#a0aec0/)
  })
  it('turns lift and press motion off under reduced motion', () => {
    const i = css.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(i).toBeGreaterThan(-1)
    expect(css.slice(i, i + 400)).toContain('.clay-btn')
  })
  it('has no Sunny Playground leftovers', () => {
    expect(css).not.toContain('clay-btn-coral')
    expect(css).not.toContain('clay-band-sun')
  })
})
