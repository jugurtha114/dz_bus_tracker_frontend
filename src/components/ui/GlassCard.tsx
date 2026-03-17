import React from 'react';
import { View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

type GlassVariant = 'default' | 'primary' | 'card' | 'dark';

interface Props extends ViewProps {
  variant?: GlassVariant;
  children: React.ReactNode;
  className?: string;
  blur?: boolean;
}

const variantClasses: Record<GlassVariant, string> = {
  default: 'glass',
  primary: 'glass-primary',
  card: 'glass-card',
  dark: 'glass-dark',
};

export function GlassCard({ variant = 'card', children, className, blur = false, style, ...props }: Props) {
  const classes = `${variantClasses[variant]} overflow-hidden rounded-xl ${className ?? ''}`;

  if (blur) {
    return (
      <BlurView intensity={20} tint="dark" style={[{ borderRadius: 12, overflow: 'hidden' }]}>
        <View className={classes} style={style} {...props}>
          {children}
        </View>
      </BlurView>
    );
  }

  return (
    <View className={classes} style={style} {...props}>
      {children}
    </View>
  );
}
