/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e8f4fd',
          100: '#bfdff9',
          200: '#94c8f5',
          300: '#60aaed',
          400: '#2e8fe4',
          500: '#0078d4',
          600: '#006cbe',
          700: '#005fa8',
          800: '#004f8c',
          900: '#003d70',
        },
        accent: {
          50:  '#fff4ce',
          400: '#f5a623',
          500: '#e86c00',
          600: '#cc5f00',
        },
        ink: {
          DEFAULT: '#1b2a4a',
          secondary: '#5a6a85',
          muted: '#8b95a5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':   'fadeIn 0.25s ease-in',
        'slide-up':  'slideUp 0.3s ease-out',
        'spin-slow': 'spin 1.5s linear infinite',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:   { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:  { '0%': { transform: 'translateY(12px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        pulseDot: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.4' } },
      },
    },
  },
  plugins: [],
}
