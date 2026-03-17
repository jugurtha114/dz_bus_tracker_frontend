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
  className?: string;
}

export function SecondaryButton({ label, onPress, loading = false, disabled = false, icon, size = 'md', className }: Props) {
  const sizeClasses = { sm: 'py-2 px-4 rounded-lg', md: 'py-3 px-6 rounded-xl', lg: 'py-4 px-8 rounded-xl' };
  const textSizes = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' };
  const iconSizes = { sm: 16, md: 18, lg: 20 };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      className={`border border-primary/40 items-center justify-center flex-row gap-2 min-h-[44px] ${sizeClasses[size]} ${disabled ? 'opacity-50' : ''} ${className ?? ''}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#21c45d" />
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon as never} size={iconSizes[size]} color="#21c45d" />}
          <Text className={`text-primary font-semibold ${textSizes[size]}`}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
