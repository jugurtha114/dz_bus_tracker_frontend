import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  value: number; // 0-5
  onChange?: (value: number) => void;
  size?: number;
  readonly?: boolean;
}

export function RatingStars({ value, onChange, size = 20, readonly = false }: Props) {
  return (
    <View className="flex-row gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (readonly) {
          return (
            <MaterialCommunityIcons
              key={star}
              name={filled ? 'star' : 'star-outline'}
              size={size}
              color={filled ? '#f59e0b' : '#64748b'}
            />
          );
        }
        return (
          <TouchableOpacity
            key={star}
            onPress={() => onChange?.(star)}
            className="min-w-[44px] min-h-[44px] items-center justify-center"
            accessibilityLabel={`${star} étoile${star > 1 ? 's' : ''}`}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name={filled ? 'star' : 'star-outline'}
              size={size}
              color={filled ? '#f59e0b' : '#64748b'}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
