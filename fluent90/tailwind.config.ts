import type { Config } from 'tailwindcss'
import { PALETTE } from './src/styles/palette'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Sunny Playground: existing slate/indigo classes become cocoa/coral.
        slate: PALETTE.cocoa,
        indigo: PALETTE.coral,
        cocoa: PALETTE.cocoa,
        coral: PALETTE.coral,
        cream: PALETTE.cream,
        card: PALETTE.card,
        ink: PALETTE.ink,
        sun: PALETTE.sun,
        'sky-clay': PALETTE.sky,
        leaf: PALETTE.leaf,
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
