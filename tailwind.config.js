/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#465BFA',
          50: '#EEF0FF',
          100: '#E0E4FF',
          200: '#C7CDFF',
          300: '#A5AEFF',
          500: '#465BFA',
          600: '#3B4EDB',
          700: '#3140B3',
          800: '#2A3793',
        },
        teal: {
          DEFAULT: '#10A6A6',
          50: '#E7F7F7',
          100: '#CFF0F0',
          500: '#10A6A6',
          600: '#0D8F8F',
          700: '#0B7676',
        },
        ink: {
          DEFAULT: '#172033',
          soft: '#334155',
          muted: '#64748B',
          faint: '#94A3B8',
        },
        canvas: '#F5F7FB',
        line: '#E6EAF2',
        surface: '#FFFFFF',
        success: { DEFAULT: '#0E9F6E', light: '#E6F7F0', dark: '#047857' },
        warning: { DEFAULT: '#D97706', light: '#FEF3E2', dark: '#B45309' },
        danger: { DEFAULT: '#DC2626', light: '#FEECEC', dark: '#B91C1C' },
      },
      fontFamily: {
        sans: [
          'Inter Variable',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 32, 51, 0.05)',
        raised: '0 8px 24px -12px rgba(23, 32, 51, 0.18)',
        pop: '0 24px 48px -20px rgba(23, 32, 51, 0.28)',
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 160ms ease-out',
        'slide-up': 'slide-up 200ms ease-out',
        'slide-in-right': 'slide-in-right 220ms ease-out',
      },
    },
  },
  plugins: [],
}
