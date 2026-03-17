import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';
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

export function PrimaryButton({ label, onPress, loading = false, disabled = false, icon, size = 'md', className }: Props) {
  const sizeClasses = {
    sm: 'py-2 px-4 rounded-lg',
    md: 'py-3 px-6 rounded-xl',
    lg: 'py-4 px-8 rounded-xl',
  };
  const textSizes = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' };
  const iconSizes = { sm: 16, md: 18, lg: 20 };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      className={`bg-primary items-center justify-center flex-row gap-2 min-h-[44px] ${sizeClasses[size]} ${disabled ? 'opacity-50' : ''} ${className ?? ''}`}
      style={{ shadowColor: '#21c45d', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 }}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#122017" />
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon as never} size={iconSizes[size]} color="#122017" />}
          <Text className={`text-background-dark font-bold ${textSizes[size]}`}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
