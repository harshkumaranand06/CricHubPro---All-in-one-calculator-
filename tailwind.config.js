/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      colors: {
        brand: {
          indigo: '#6366f1',
          emerald: '#10b981',
          violet: '#8b5cf6',
          rose: '#f43f5e',
          amber: '#f59e0b',
          cyan: '#06b6d4',
        },
        dark: {
          border: 'rgba(255, 255, 255, 0.08)',
          bg: '#09090b', // Vercel-like deep dark
          card: '#121214', // Linear-like card dark
          cardHover: '#18181b',
          input: '#1d1d21',
          muted: '#a1a1aa',
          heading: '#f4f4f5',
        }
      },
      animation: {
        'glow-pulse': 'glow 3s infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(99, 102, 241, 0.2)' },
          '100%': { boxShadow: '0 0 15px rgba(99, 102, 241, 0.5)' },
        }
      }
    },
  },
  plugins: [],
}
