/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'teal-brand': {
          50:  '#f0fafa',
          100: '#cceff1',
          200: '#99dfe3',
          300: '#5ec8cf',
          400: '#2aadb7',
          500: '#0d5c63',
          600: '#0a4a50',
          700: '#07383d',
          800: '#052629',
          900: '#021415',
        },
        'amber-brand': {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
      fontFamily: {
        sans: ['Noto Sans', 'Noto Sans Telugu', 'Noto Sans Devanagari', 'system-ui', 'sans-serif']
      },
      fontSize: {
        'base': ['16px', { lineHeight: '1.6' }],
      },
      minHeight: {
        'touch': '48px',
      },
      minWidth: {
        'touch': '48px',
      }
    }
  },
  plugins: []
}
