/**
 * Sunny Playground palette. Tailwind's `slate` is remapped to `cocoa` and
 * `indigo` to `coral` (see tailwind.config.ts), so existing classes pick it up.
 */
type Scale = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950, string>

const cocoa: Scale = {
  50: '#FFF6E6',
  100: '#FCEBD2',
  200: '#F2DCC0',
  300: '#E0C6A6',
  400: '#C2A27E',
  500: '#7F5F3D',
  600: '#664A2D',
  700: '#523B22',
  800: '#3F2E1A',
  900: '#3A2A12',
  950: '#1F160A',
}

const coral: Scale = {
  50: '#FFF1EC',
  100: '#FFE2D7',
  200: '#FFC6B2',
  300: '#FFA286',
  400: '#FF7A59',
  500: '#F15F3B',
  600: '#C2410C',
  700: '#A3360E',
  800: '#842D10',
  900: '#6B2610',
  950: '#3D1206',
}

export const PALETTE = {
  cocoa,
  coral,
  cream: cocoa[50],
  card: '#FFFDF8',
  ink: '#3A2A12',
  sun: '#FFC93C',
  sky: '#3DB5FF',
  leaf: '#4ADE80',
} as const

function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}

/** WCAG 2 contrast ratio between two hex colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
