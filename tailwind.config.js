/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'brand-red': '#E8000D',
        'brand-black': '#0A0A0A',
        'brand-white': '#F5F5F5',
        'brand-muted': '#888888',
        'brand-surface': '#111111',
      },
      fontFamily: {
        heading: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
