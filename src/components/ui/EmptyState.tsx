import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  icon?: string;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ icon = 'inbox-outline', title, message, action }: Props) {
  return (
    <View className="flex-1 items-center justify-center py-16 gap-4 px-8">
      <View className="w-20 h-20 rounded-full glass-primary items-center justify-center">
        <MaterialCommunityIcons name={icon as never} size={36} color="#21c45d" />
      </View>
      <View className="items-center gap-2">
        <Text className="text-text-primary font-bold text-lg text-center">{title}</Text>
        {message && <Text className="text-text-secondary text-sm text-center">{message}</Text>}
      </View>
      {action && <PrimaryButton label={action.label} onPress={action.onPress} className="mt-2" />}
    </View>
  );
}
