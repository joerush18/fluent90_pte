import colors from 'tailwindcss/colors'

/**
 * Ocean & Mint palette for the outlined clay look. Tailwind's `slate` stays the
 * default cool slate and `indigo` is remapped to the default `blue` scale (see
 * tailwind.config.ts), so existing indigo-* classes become the blue primary.
 */
export const PALETTE = {
  slate: colors.slate,
  blue: colors.blue,
  ink: '#2D3748',
  band: '#EFF6FF',
  mintBand: '#F0FDF4',
  primary: '#2563EB',
  primaryHover: '#1D4ED8',
  mint: '#34D399',
  pastelBlue: '#BFDBFE',
  pastelMint: '#A7F3D0',
  lemon: '#FDE68A',
  pink: '#FBCFE8',
  darkSurface: '#1A202C',
  darkRaised: '#2D3748',
  darkShadow: '#0B0F19',
  darkOutline: '#A0AEC0',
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
