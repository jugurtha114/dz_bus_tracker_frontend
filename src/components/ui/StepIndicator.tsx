import React from 'react';
import { View, Text } from 'react-native';

interface Props {
  current: number;
  total: number;
}

export function StepIndicator({ current, total }: Props) {
  return (
    <View className="flex-row items-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          className={`h-1.5 rounded-full transition-all ${i < current ? 'bg-primary' : i === current ? 'bg-primary w-6' : 'bg-white/20'}`}
          style={{ width: i === current ? 24 : 8 }}
        />
      ))}
      <Text className="text-text-secondary text-xs ml-1">{current + 1}/{total}</Text>
    </View>
  );
}
