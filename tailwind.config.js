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
          line: '#e6eae3',
          forest: '#163825',
          forestDark: '#0f281a',
          sage: '#245238',
          leaf: '#2f6f4b',
          mint: '#d1f2de',
          mist: '#ebf4ee',
          ink: '#0f1713',
          muted: '#5f6c64',
          amber: '#fef3c7',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,19,0.03), 0 4px 16px rgba(15,23,19,0.03)',
        'card-hover': '0 4px 12px rgba(15,23,19,0.05), 0 16px 36px rgba(22,56,37,0.08)',
        float: '0 8px 30px rgba(15,23,19,0.12)',
        dock: '0 -4px 28px rgba(15,23,19,0.07)',
      },
    },
  },
  plugins: [],
}
