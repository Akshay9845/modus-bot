import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(0 0% 100%)',
        fg: 'hsl(222 47% 11%)',
        subtle: 'hsl(210 16% 96%)',
        ring: 'hsl(215 20% 65%)',
      },
      boxShadow: {
        soft: '0 6px 20px rgba(0,0,0,0.06)',
      },
      maxWidth: {
        'chat': '880px',
      },
    },
  },
  darkMode: 'class',
  plugins: [],
};
export default config;
