/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#0F0E0C',
        card: '#1A1816',
        'card-selected': '#1F1A17',
        border: '#2A2724',
        text: '#F5E6D3',
        muted: '#8B8076',
        primary: '#FF6B35',
        'primary-dark': '#C73E1D',
        'primary-light': '#FF8C42',
        vorspeise: '#8FB339',
        hauptspeise: '#FF6B35',
        nachspeise: '#E8956E',
      },
      fontFamily: {
        display: ['Oswald-Bold'],
        'display-medium': ['Oswald-Medium'],
        sans: ['DMSans-Regular'],
        'sans-bold': ['DMSans-Bold'],
        mono: ['JetBrainsMono-Regular'],
        'mono-medium': ['JetBrainsMono-Medium'],
      },
      letterSpacing: {
        widest2: '0.18em',
        widest3: '0.2em',
        widest4: '0.25em',
      },
    },
  },
  plugins: [],
};
