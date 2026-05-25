/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        accent: {
          cyan: '#06b6d4',
          violet: '#8b5cf6',
          emerald: '#10b981',
        },
        surface: {
          900: '#0a0f1a',
          800: '#111827',
          700: '#1a2332',
        },
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(6, 182, 212, 0.25)',
        'glow-violet': '0 0 30px rgba(139, 92, 246, 0.2)',
      },
    },
  },
  plugins: [],
};
