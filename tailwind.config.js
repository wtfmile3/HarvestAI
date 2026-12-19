/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#14532D',
        primary: '#15803D',
        fresh: '#22C55E',
        light: '#DCFCE7',
        bg: '#F7F9F6',
        ink: '#17251C',
        muted: '#68756C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
