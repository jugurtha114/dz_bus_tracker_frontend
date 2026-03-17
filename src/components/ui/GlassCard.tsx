import React from 'react';
import { View, ViewProps } from 'react-native';

type GlassVariant = 'default' | 'primary' | 'card' | 'dark' | 'glow';

interface Props extends ViewProps {
  variant?: GlassVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<GlassVariant, object> = {
  default: {
    backgroundColor: 'rgba(13, 31, 53, 0.80)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.18)',
    borderRadius: 14,
    overflow: 'hidden',
  },
  primary: {
    backgroundColor: 'rgba(0, 212, 170, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.30)',
    borderRadius: 14,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: 'rgba(13, 31, 53, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    overflow: 'hidden',
  },
  dark: {
    backgroundColor: 'rgba(3, 13, 26, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 14,
    overflow: 'hidden',
  },
  glow: {
    backgroundColor: 'rgba(13, 31, 53, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.40)',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#00D4AA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export function GlassCard({ variant = 'card', children, className, style, ...props }: Props) {
  return (
    <View style={[variantStyles[variant], style]} className={className} {...props}>
      {children}
    </View>
  );
}
