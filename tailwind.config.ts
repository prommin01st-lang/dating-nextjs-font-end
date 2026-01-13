import tailwindcssLogical from 'tailwindcss-logical'
import type { Config } from 'tailwindcss'

import tailwindPlugin from './src/@core/tailwind/plugin'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,css}'],
  corePlugins: {
    preflight: false
  },
  important: '#__next',
  plugins: [tailwindcssLogical, tailwindPlugin],
  theme: {
    extend: {
      colors: {
        tinder: {
          primary: '#fe3c72',
          gradientStart: '#fd267a',
          gradientEnd: '#ff6036',
        }
      },
      backgroundImage: {
        'tinder-gradient': 'linear-gradient(to right, #fd267a, #ff6036)',
      }
    }
  }
}

export default config
