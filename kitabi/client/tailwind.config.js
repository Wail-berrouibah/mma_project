/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#173d32',
          '80': 'rgba(23, 61, 50, 0.82)',
          '55': 'rgba(23, 61, 50, 0.55)',
          '28': 'rgba(23, 61, 50, 0.28)',
          '18': 'rgba(23, 61, 50, 0.18)',
          '08': 'rgba(23, 61, 50, 0.08)',
        },
        cream: {
          DEFAULT: '#f5f0e6',
          soft: '#fbf8f1',
        },
        gold: {
          DEFAULT: '#c6a568',
          30: 'rgba(198, 165, 104, 0.32)',
        },
        rust: '#8c3a28',
      },
      fontFamily: {
        display: ['"Playfair Display"', '"Times New Roman"', 'serif'],
        body: ['Inter', 'system-ui', '-apple-system', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        numeric: ['"DM Mono"', '"SFMono-Regular"', 'Consolas', '"Liberation Mono"', 'monospace'],
      },
      borderRadius: {
        xs: '2px',
        sm: '3px',
      },
      letterSpacing: {
        label: '0.22em',
        wider2: '0.34em',
      },
      maxWidth: {
        content: '76rem',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
