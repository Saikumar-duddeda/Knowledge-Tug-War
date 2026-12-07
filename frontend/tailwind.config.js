/** @type {import('tailwindcss').Config} */
export default {
  prefix: 'tw-',
  corePlugins: {
    preflight: false,
  },
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fredoka', 'Nunito', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#0F172A',
          sky: '#EFF6FF',
          gold: '#F59E0B',
          blue: '#2563EB',
          blueDark: '#1D4ED8',
          red: '#DC2626',
          redDark: '#B91C1C',
          emerald: '#10B981',
        },
      },
      boxShadow: {
        game: '0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.08)',
        tactileBlue: '0 4px 0 0 #1D4ED8',
        tactileRed: '0 4px 0 0 #B91C1C',
        tactileGold: '0 5px 0 0 #D97706',
      },
    },
  },
  plugins: [],
};
