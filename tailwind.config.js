const plugin = require('tailwindcss/plugin');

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
        primary: '#00D4AA',
        'primary-dark': '#00B894',
        'primary-light': '#06EFC5',
        'primary-glow': 'rgba(0,212,170,0.25)',
        'background-ultra': '#030D1A',
        'background-dark': '#060F1E',
        'background-mid': '#0A1628',
        'card-dark': '#0D1F35',
        'card-medium': '#122A42',
        'card-glass': 'rgba(13,31,53,0.75)',
        'text-primary': '#F0F8FF',
        'text-secondary': '#94A3B8',
        'text-muted': '#475569',
        'border-default': 'rgba(255,255,255,0.08)',
        'border-primary': 'rgba(0,212,170,0.25)',
        'border-glow': 'rgba(0,212,170,0.5)',
        success: '#00D4AA',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
        'green-glow': 'rgba(0,212,170,0.15)',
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
    },
  },
  plugins: [
    plugin(({ addUtilities }) =>
      addUtilities({
        '.glass': {
          backgroundColor: 'rgba(13, 31, 53, 0.80)',
          borderWidth: '1px',
          borderColor: 'rgba(0, 212, 170, 0.18)',
          borderRadius: '14px',
          overflow: 'hidden',
        },
        '.glass-card': {
          backgroundColor: 'rgba(13, 31, 53, 0.65)',
          borderWidth: '1px',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
        },
        '.glass-primary': {
          backgroundColor: 'rgba(0, 212, 170, 0.08)',
          borderWidth: '1px',
          borderColor: 'rgba(0, 212, 170, 0.22)',
          borderRadius: '12px',
        },
        '.glass-dark': {
          backgroundColor: 'rgba(3, 13, 26, 0.92)',
          borderWidth: '1px',
          borderColor: 'rgba(255, 255, 255, 0.06)',
          borderRadius: '14px',
        },
        '.glass-glow': {
          backgroundColor: 'rgba(13, 31, 53, 0.85)',
          borderWidth: '1px',
          borderColor: 'rgba(0, 212, 170, 0.35)',
          borderRadius: '14px',
          shadowColor: '#00D4AA',
          shadowOffset: '0 0',
          shadowOpacity: '0.15',
          shadowRadius: '12px',
        },
        '.text-label': {
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: '700',
        },
        '.gradient-primary': {
          background: 'linear-gradient(135deg, #00D4AA 0%, #06B6D4 100%)',
        },
      })
    ),
  ],
};
