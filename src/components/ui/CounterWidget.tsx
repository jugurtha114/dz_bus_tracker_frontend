import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

export function CounterWidget({ value, min = 0, max = 100, onChange }: Props) {
  const decrement = () => value > min && onChange(value - 1);
  const increment = () => value < max && onChange(value + 1);

  return (
    <View className="flex-row items-center gap-6">
      <TouchableOpacity
        onPress={decrement}
        disabled={value <= min}
        className="w-14 h-14 rounded-full glass-card border border-white/20 items-center justify-center min-w-[44px] min-h-[44px]"
        accessibilityLabel="Diminuer"
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="minus" size={28} color={value <= min ? '#64748b' : '#f1f5f3'} />
      </TouchableOpacity>
      <Text className="text-text-primary font-black text-5xl min-w-[60px] text-center">{value}</Text>
      <TouchableOpacity
        onPress={increment}
        disabled={value >= max}
        className="w-14 h-14 rounded-full bg-primary items-center justify-center min-w-[44px] min-h-[44px]"
        accessibilityLabel="Augmenter"
        accessibilityRole="button"
        style={{ shadowColor: '#21c45d', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 }}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#122017" />
      </TouchableOpacity>
    </View>
  );
}
