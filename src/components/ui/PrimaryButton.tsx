import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'filled' | 'outline';
  className?: string;
  style?: object;
}

export function PrimaryButton({ label, onPress, loading = false, disabled = false, icon, size = 'md', variant = 'filled', className, style }: Props) {
  const heights = { sm: 40, md: 50, lg: 58 };
  const fontSizes = { sm: 13, md: 15, lg: 17 };

  const filledStyle = {
    backgroundColor: disabled ? 'rgba(6,182,212,0.3)' : '#06B6D4',
    borderRadius: 14,
    height: heights[size],
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    paddingHorizontal: 20,
    shadowColor: '#06B6D4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: disabled ? 0 : 0.3,
    shadowRadius: 12,
    elevation: disabled ? 0 : 6,
  };

  const outlineStyle = {
    backgroundColor: 'rgba(6,182,212,0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(6,182,212,0.4)',
    height: heights[size],
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    paddingHorizontal: 20,
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[variant === 'filled' ? filledStyle : outlineStyle, style]}
      className={className}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'filled' ? '#030D1A' : '#06B6D4'} />
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon as never} size={fontSizes[size] + 2} color={variant === 'filled' ? '#030D1A' : '#06B6D4'} />}
          <Text style={{ color: variant === 'filled' ? '#030D1A' : '#06B6D4', fontSize: fontSizes[size], fontWeight: '700', letterSpacing: 0.3 }}>
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}
