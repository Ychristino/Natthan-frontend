/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Rally orange — primary accent (Dakar / KTM inspired)
        copper: {
          50:  '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        // Warm neutral — light content surfaces
        trail: {
          50:  '#fafaf8',
          100: '#f3f1ed',
          200: '#e6e2db',
          300: '#cdc7bc',
          400: '#aaa396',
          500: '#7e7870',
          600: '#5f5a53',
          700: '#403c36',
          800: '#26231e',
          900: '#151210',
          950: '#080706',
        },
        // Carbon / dark chrome — sidebar, dark UI elements
        carbon: {
          50:  '#f6f6f7',
          100: '#e1e2e4',
          200: '#c3c4c8',
          300: '#9a9ca2',
          400: '#72747c',
          500: '#585a62',
          600: '#43444d',
          700: '#2e2f36',
          800: '#1c1d22',
          900: '#0e0f12',
          950: '#07080a',
        },
      },
      fontFamily: {
        display: ['Oswald', 'system-ui', 'sans-serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-copper': '0 0 0 3px rgba(234,88,12,0.18)',
        'glow-red':    '0 0 0 3px rgba(239,68,68,0.18)',
        'glow-green':  '0 0 0 3px rgba(34,197,94,0.18)',
        'card':        '0 1px 3px 0 rgb(0 0 0 / 0.07), 0 1px 2px -1px rgb(0 0 0 / 0.07)',
        'card-md':     '0 4px 8px -2px rgb(0 0 0 / 0.10), 0 2px 4px -2px rgb(0 0 0 / 0.06)',
        'card-lg':     '0 8px 16px -4px rgb(0 0 0 / 0.12), 0 4px 8px -4px rgb(0 0 0 / 0.08)',
        'auth':        '0 24px 48px -12px rgb(0 0 0 / 0.40)',
      },
    },
  },
  plugins: [],
};
