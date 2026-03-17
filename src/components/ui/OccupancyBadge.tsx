import React from 'react';
import { View, Text } from 'react-native';
import type { OccupancyLevel } from '@app-types/bus.types';

interface Props {
  level: OccupancyLevel;
  count?: number;
  capacity?: number;
}

const configs: Record<OccupancyLevel, { bg: string; text: string; label: string }> = {
  low: { bg: 'bg-green-500/15', text: 'text-green-400', label: 'Libre' },
  medium: { bg: 'bg-amber-500/15', text: 'text-amber-400', label: 'Moyen' },
  high: { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Bondé' },
};

export function OccupancyBadge({ level, count, capacity }: Props) {
  const config = configs[level] ?? configs.low;
  const label = count != null && capacity != null ? `${count}/${capacity}` : config.label;
  return (
    <View className={`px-2 py-0.5 rounded-full ${config.bg}`}>
      <Text className={`text-xs font-semibold ${config.text}`}>{label}</Text>
    </View>
  );
}
