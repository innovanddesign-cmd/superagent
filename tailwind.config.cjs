/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'navy': 'var(--navy)',
        'navy-2': 'var(--navy-2)',
        'navy-3': 'var(--navy-3)',
        'navy-4': 'var(--navy-4)',
        'indigo': 'var(--indigo)',
        'indigo-light': 'var(--indigo-light)',
        'emerald': 'var(--emerald)',
        'amber': 'var(--amber)',
        'red': 'var(--red)',
        'slate': 'var(--slate)',
        'slate-light': 'var(--slate-light)',
        'white': 'var(--white)',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.3s ease',
        pulseSoft: 'pulseSoft 2s infinite',
        blink: 'blink 1s infinite',
      }
    },
  },
  plugins: [],
}