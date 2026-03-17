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
      className={className}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(239,68,68,0.08)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.30)', borderRadius: 14, paddingVertical: 14, opacity: disabled ? 0.5 : 1 }}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#EF4444" />
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon as never} size={18} color="#EF4444" />}
          <Text style={{ color: '#EF4444', fontSize: 15, fontWeight: '700' }}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
