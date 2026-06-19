/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF5F0',
          100: '#FFE6D6',
          200: '#FFC9A8',
          300: '#FFA670',
          400: '#FF8442',
          500: '#FF6B35',
          600: '#E8541E',
          700: '#BF3F12',
          800: '#95320E',
          900: '#6B2309',
        },
        forest: {
          50: '#EFF6F1',
          100: '#D7E8DC',
          200: '#A8CEB4',
          300: '#6FA983',
          400: '#407D57',
          500: '#1B4332',
          600: '#133125',
          700: '#0E251B',
          800: '#0A1C14',
          900: '#07130E',
        },
        cream: {
          50: '#FDFBF7',
          100: '#F7F3EC',
          200: '#EFE7D8',
          300: '#E2D4BA',
          400: '#C9B58E',
        },
        warmgray: {
          400: '#A8A199',
          500: '#8B8680',
          600: '#6E6964',
          700: '#524E4A',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl2: '14px',
      },
      boxShadow: {
        warm: '0 10px 30px -12px rgba(255, 107, 53, 0.25)',
        card: '0 4px 24px -6px rgba(27, 67, 50, 0.08), 0 2px 8px -2px rgba(27, 67, 50, 0.06)',
      },
      backgroundImage: {
        'diagonal-stripes': 'repeating-linear-gradient(45deg, transparent, transparent 12px, rgba(255,107,53,0.06) 12px, rgba(255,107,53,0.06) 24px)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in-up': 'fadeInUp 0.6s ease-out both',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
