const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#21c45d',
        'primary-dark': '#16a34a',
        'primary-light': '#4ade80',
        'background-dark': '#122017',
        'background-ultra': '#050D12',
        'background-light': '#f6f8f7',
        'card-dark': '#0A161E',
        'card-medium': '#1a2f24',
        'text-primary': '#f1f5f3',
        'text-secondary': '#94a3b8',
        'text-muted': '#64748b',
        'border-default': 'rgba(255,255,255,0.1)',
        'border-primary': 'rgba(33,196,93,0.2)',
        success: '#21c45d',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        'inter-thin': ['Inter-Thin', 'sans-serif'],
        'inter-light': ['Inter-Light', 'sans-serif'],
        'inter-regular': ['Inter-Regular', 'sans-serif'],
        'inter-medium': ['Inter-Medium', 'sans-serif'],
        'inter-semibold': ['Inter-SemiBold', 'sans-serif'],
        'inter-bold': ['Inter-Bold', 'sans-serif'],
        'inter-extrabold': ['Inter-ExtraBold', 'sans-serif'],
        'inter-black': ['Inter-Black', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      spacing: {
        18: '72px',
        22: '88px',
        88: '352px',
        100: '400px',
        120: '480px',
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) =>
      addUtilities({
        '.glass': {
          backgroundColor: 'rgba(18, 32, 23, 0.85)',
          borderWidth: '1px',
          borderColor: 'rgba(33, 196, 93, 0.15)',
          borderRadius: '12px',
          overflow: 'hidden',
        },
        '.glass-card': {
          backgroundColor: 'rgba(255,255,255,0.05)',
          borderWidth: '1px',
          borderColor: 'rgba(255,255,255,0.1)',
          borderRadius: '12px',
        },
        '.glass-primary': {
          backgroundColor: 'rgba(33, 196, 93, 0.10)',
          borderWidth: '1px',
          borderColor: 'rgba(33, 196, 93, 0.20)',
          borderRadius: '12px',
        },
        '.glass-dark': {
          backgroundColor: 'rgba(5, 13, 18, 0.90)',
          borderWidth: '1px',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
        },
        '.text-label': {
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          fontWeight: '700',
        },
      })
    ),
  ],
};
