/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        olive: {
          50:  '#f4f6ee',
          100: '#e6ead3',
          200: '#cdd5a9',
          300: '#aebb77',
          400: '#90a350',
          500: '#6B7C4A',
          600: '#5C6B3A',
          700: '#48542e',
          800: '#3a4327',
          900: '#2e3520',
        },
        beige: {
          50:  '#FAFAF5',
          100: '#F5F0E8',
          200: '#EDE8DC',
          300: '#E0D8C8',
          400: '#CFC5AF',
          500: '#BDB098',
        },
        terra: {
          50:  '#fdf2ee',
          100: '#fae2d8',
          200: '#f5c4b0',
          300: '#eda07f',
          400: '#e2754d',
          500: '#C4623A',
          600: '#a84d2d',
          700: '#8a3c24',
          800: '#712f1e',
          900: '#5c261a',
        },
        dark: {
          50:  '#f5f5f5',
          100: '#e0e0e0',
          200: '#bdbdbd',
          300: '#9e9e9e',
          400: '#757575',
          500: '#616161',
          600: '#424242',
          700: '#2A2A2A',
          800: '#1C1C1C',
          900: '#121212',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Cal Sans', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-olive': 'linear-gradient(135deg, #6B7C4A 0%, #5C6B3A 100%)',
        'gradient-warm': 'linear-gradient(135deg, #F5F0E8 0%, #EDE8DC 100%)',
        'gradient-terra': 'linear-gradient(135deg, #C4623A 0%, #a84d2d 100%)',
        'gradient-dark': 'linear-gradient(135deg, #1C1C1C 0%, #2A2A2A 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'card': '0 2px 20px rgba(0,0,0,0.06)',
        'card-hover': '0 8px 30px rgba(0,0,0,0.12)',
        'olive': '0 4px 20px rgba(107, 124, 74, 0.3)',
        'terra': '0 4px 20px rgba(196, 98, 58, 0.3)',
      },
    },
  },
  plugins: [],
}
