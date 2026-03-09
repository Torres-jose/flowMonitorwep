// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#027A42',
          light: '#1CB87E',
          dark: '#015C30',
        },
        text: {
          1: '#0C1E11',
          2: '#2A4830',
          3: '#527558',
          4: '#90B096',
        },
        border: {
          DEFAULT: '#DDE8DE',
          med: '#BDD4BF',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-online': 'pulse-online 2.2s infinite',
        'flash-update': 'flash-update 0.6s ease-out',
      },
    },
  },
  plugins: [],
}