/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0A',
        charcoal: '#1E1E1E',
        ash: '#8A8A8A',
        bone: '#F4F2EE',
        glass: 'rgba(255,255,255,0.12)',
      },
      fontFamily: {
        display: ['"Syne"', 'Arial Black', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
