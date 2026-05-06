/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './hooks/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        surface: '#000000',
        elevated: '#121212',
        border: '#262626',
        'border-light': '#363636',
        primary: '#0095f6',
        'primary-text': '#ffffff',
        secondary: '#8e8e8e',
        error: '#ed4956',
        like: '#ff3040',
        verified: '#0095f6',
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
