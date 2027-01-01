/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nordic: {
          canvas: '#f5f6f2',
          sand: '#eef0ea',
          surface: '#ffffff',
          line: '#edf0ea',
          forest: '#163825',
          forestDark: '#0f281a',
          sage: '#245238',
          leaf: '#2f6f4b',
          mint: '#d1f2de',
          mist: '#ebf4ee',
          ink: '#0f1713',
          muted: '#5f6c64',
          amber: '#fef3c7',
          accent: '#10b981',
          accentDark: '#059669',
          accentSoft: '#ecfdf5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,19,0.02), 0 6px 24px rgba(15,23,19,0.03)',
        'card-hover': '0 6px 18px rgba(15,23,19,0.04), 0 20px 44px rgba(22,56,37,0.07)',
        float: '0 10px 34px rgba(15,23,19,0.12)',
        dock: '0 -4px 28px rgba(15,23,19,0.06)',
      },
    },
  },
  plugins: [],
}
