/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        board: ['"Share Tech Mono"', 'monospace'],
        display: ['"Orbitron"', 'sans-serif'],
      },
      colors: {
        board: {
          bg: '#0a0e14',
          panel: '#111820',
          border: '#1e2a3a',
          text: '#c8d6e5',
          accent: '#f5c518',
          green: '#1a4d2e',
          yellow: '#4d4a1a',
          orange: '#4d2e1a',
          red: '#4d1a1a',
          blue: '#1a2e4d',
        },
      },
      animation: {
        'blink-slow': 'blink 2s step-end infinite',
        'slide-in': 'slideIn 0.4s ease-out',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
