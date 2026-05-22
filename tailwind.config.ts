import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      'colors': {
        'primary': 'var(--primary)',
      }
    },
  },
  plugins: [],
} satisfies Config
