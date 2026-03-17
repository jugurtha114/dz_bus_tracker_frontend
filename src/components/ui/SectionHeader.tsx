import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface Props {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, action }: Props) {
  return (
    <View className="flex-row justify-between items-center mb-3">
      <Text className="text-text-primary font-bold text-base">{title}</Text>
      {action && (
        <TouchableOpacity onPress={action.onPress} className="min-h-[44px] justify-center">
          <Text className="text-primary text-sm font-medium">{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
