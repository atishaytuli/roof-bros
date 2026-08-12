// tailwind.config.js
import formsPlugin from '@tailwindcss/forms';
import componentTokensPlugin from './app/tailwind-plugins/component-tokens.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/{**,.client,.server}/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      borderRadius: {
        xs: '6px', // Small elements
        md: '28px', // Medium/standard elements
        full: '100%', // Circular elements
        pill: '9999px', // Pill-shaped elements
      },
      fontSize: {
        xs: '13px', // Smallest text
        sm: '16px', // Small text
        base: '16px', // Base text
        md: '21px', // Medium text
        lg: '24px', // Large text
        xl: '36px', // Extra large text
        '2xl': '44px', // 2x large text
        '3xl': '54px', // 3x large text
      },
      fontFamily: {
        // Base font families
        sans: [
          '"Apercu Pro"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: ['"Apercu Pro Mono"', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', 'monospace'],
        // Role-based aliases
        heading: ['"Apercu Pro"', 'sans-serif'],
        body: ['"Apercu Pro"', 'sans-serif'],
        ui: ['"Apercu Pro"', 'sans-serif'],
        code: ['"Apercu Pro Mono"', 'monospace'],
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        bold: 700,
      },
      colors: {
        // Your custom colors
        primary: '#7D1017',
        secondary: '#DADADA',
        active: '#2835F6',
        warning: '#FFC107',
        text: '#2E2E2E',
      },
    },
  },
  plugins: [formsPlugin, componentTokensPlugin],
};
