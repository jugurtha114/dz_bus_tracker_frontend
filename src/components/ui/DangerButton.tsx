import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  className?: string;
}

export function DangerButton({ label, onPress, loading = false, disabled = false, icon, className }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      className={`border border-red-500/40 py-3 px-6 rounded-xl items-center justify-center flex-row gap-2 min-h-[44px] ${disabled ? 'opacity-50' : ''} ${className ?? ''}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#ef4444" />
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon as never} size={18} color="#ef4444" />}
          <Text className="text-red-400 font-semibold text-base">{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
