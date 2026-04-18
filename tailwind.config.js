/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Rally orange — primary accent (Dakar/KTM inspired)
        copper: {
          50:  '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',  // bright rally orange
          600: '#ea580c',  // primary button
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        // Warm neutral — dusty cream, dirt, asphalt
        trail: {
          50:  '#fdfcf8',  // almost white — main bg
          100: '#f5f0e8',  // warm cream
          200: '#e8dece',  // light dust
          300: '#d0c4ae',
          400: '#b0a088',
          500: '#8a7a60',
          600: '#6b5e45',
          700: '#4a3f2c',
          800: '#2e2618',
          900: '#1a1208',  // near black
          950: '#0d0904',  // true black-brown
        },
      },
      fontFamily: {
        display: ['Oswald', 'system-ui', 'sans-serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
