/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2b5aac',
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#2b5aac',
          600: '#1e4080',
          700: '#1e3a8a',
          800: '#1e293b',
          900: '#0f172a',
        },
        'dark-color': '#101316',
        'font-color': '#8391a1',
        'border-color': '#dadada',
        'white-color': '#ffffff',
        'black-color': '#000000',
        'secondary-color': '#000000',
        'grey-color': '#838383',
        'grey-color1': '#888888',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 20px rgba(0, 0, 0, 0.03)',
        'medium': '0 4px 24px rgba(0, 0, 0, 0.08)',
        'large': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'primary': '0 4px 12px rgba(43, 90, 172, 0.2)',
        'primary-lg': '0 8px 24px rgba(43, 90, 172, 0.25)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}

