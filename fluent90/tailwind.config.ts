import type { Config } from 'tailwindcss'
import { PALETTE } from './src/styles/palette'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Ocean & Mint: indigo-* classes become the blue primary.
        slate: PALETTE.slate,
        indigo: PALETTE.blue,
        ink: PALETTE.ink,
        band: PALETTE.band,
        'mint-band': PALETTE.mintBand,
        primary: PALETTE.primary,
        mint: PALETTE.mint,
        'pastel-blue': PALETTE.pastelBlue,
        'pastel-mint': PALETTE.pastelMint,
        lemon: PALETTE.lemon,
        'pink-pastel': PALETTE.pink,
      },
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fredoka', 'Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
      },
      animation: { float: 'float 7s ease-in-out infinite' },
    },
  },
  plugins: [],
} satisfies Config
