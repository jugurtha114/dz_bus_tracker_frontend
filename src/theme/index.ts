export const Colors = {
  primary: '#00D4AA',
  primaryDark: '#16a34a',
  primaryLight: '#4ade80',
  backgroundDark: '#122017',
  backgroundUltra: '#050D12',
  backgroundLight: '#f6f8f7',
  cardDark: '#0A161E',
  cardMedium: '#1a2f24',
  textPrimary: '#f1f5f3',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  borderDefault: 'rgba(255,255,255,0.1)',
  borderPrimary: 'rgba(33,196,93,0.2)',
  success: '#00D4AA',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  amber: '#f59e0b',
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',

  // Glass variants
  glass: 'rgba(18, 32, 23, 0.85)',
  glassBorder: 'rgba(33, 196, 93, 0.15)',
  glassCard: 'rgba(255,255,255,0.05)',
  glassCardBorder: 'rgba(255,255,255,0.1)',
  glassPrimary: 'rgba(33, 196, 93, 0.10)',
  glassPrimaryBorder: 'rgba(33, 196, 93, 0.20)',
  glassDark: 'rgba(5, 13, 18, 0.90)',
  glassDarkBorder: 'rgba(255, 255, 255, 0.08)',

  // Status colors
  statusApproved: '#00D4AA',
  statusPending: '#f59e0b',
  statusRejected: '#ef4444',
  statusSuspended: '#6b7280',

  // Occupancy
  occupancyLow: '#00D4AA',
  occupancyMedium: '#f59e0b',
  occupancyHigh: '#ef4444',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
} as const;

export const FontFamily = {
  thin: 'Inter-Thin',
  light: 'Inter-Light',
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  extrabold: 'Inter-ExtraBold',
  black: 'Inter-Black',
} as const;

export const BorderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999,
} as const;

export const Shadows = {
  primary: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
} as const;

export type ColorKey = keyof typeof Colors;
export type SpacingKey = keyof typeof Spacing;
export type FontSizeKey = keyof typeof FontSize;
