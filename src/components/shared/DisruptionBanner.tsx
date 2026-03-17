import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface Props {
  count: number;
  route?: string;
}

export function DisruptionBanner({ count, route }: Props) {
  const router = useRouter();
  if (count === 0) return null;
  return (
    <TouchableOpacity
      onPress={() => route && router.push(route as never)}
      className="flex-row items-center gap-3 bg-amber-500/15 border border-amber-500/30 px-4 py-3 mx-4 rounded-xl mb-3"
      activeOpacity={0.8}
    >
      <MaterialCommunityIcons name="alert" size={18} color="#f59e0b" />
      <Text className="flex-1 text-amber-400 text-sm font-medium">
        {count} perturbation{count > 1 ? 's' : ''} en cours
      </Text>
      <MaterialCommunityIcons name="chevron-right" size={16} color="#f59e0b" />
    </TouchableOpacity>
  );
}
