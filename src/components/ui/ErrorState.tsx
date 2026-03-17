import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SecondaryButton } from './SecondaryButton';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Une erreur est survenue', onRetry }: Props) {
  return (
    <View className="flex-1 items-center justify-center py-16 gap-4 px-8">
      <View className="w-20 h-20 rounded-full bg-red-500/10 items-center justify-center">
        <MaterialCommunityIcons name="alert-circle-outline" size={36} color="#ef4444" />
      </View>
      <View className="items-center gap-2">
        <Text className="text-text-primary font-bold text-lg text-center">Erreur</Text>
        <Text className="text-text-secondary text-sm text-center">{message}</Text>
      </View>
      {onRetry && <SecondaryButton label="Réessayer" onPress={onRetry} icon="refresh" />}
    </View>
  );
}
