import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  icon?: string;
  label: string;
  value: string;
  valueClassName?: string;
}

export function InfoRow({ icon, label, value, valueClassName }: Props) {
  return (
    <View className="flex-row items-center gap-3 py-3 border-b border-white/5">
      {icon && (
        <View className="w-8 h-8 rounded-lg glass-primary items-center justify-center">
          <MaterialCommunityIcons name={icon as never} size={16} color="#00D4AA" />
        </View>
      )}
      <View className="flex-1">
        <Text className="text-text-secondary text-xs mb-0.5">{label}</Text>
        <Text className={`text-text-primary font-medium text-sm ${valueClassName ?? ''}`}>{value}</Text>
      </View>
    </View>
  );
}
