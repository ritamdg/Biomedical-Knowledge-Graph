/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bio: {
          dark: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          drug: '#00d2ff',
          gene: '#2ecc71',
          disease: '#ff4757',
          sideEffect: '#ffa502',
          predicted: '#f1c40f'
        }
      }
    },
  },
  plugins: [],
}
