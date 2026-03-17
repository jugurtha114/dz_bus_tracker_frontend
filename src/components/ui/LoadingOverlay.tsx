import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { BlurView } from 'expo-blur';

interface Props {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({ visible, message }: Props) {
  if (!visible) return null;
  return (
    <BlurView intensity={30} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }}>
      <View className="flex-1 items-center justify-center gap-4">
        <View className="glass-primary rounded-2xl p-8 items-center gap-4">
          <ActivityIndicator size="large" color="#06B6D4" />
          {message && <Text className="text-text-primary text-sm font-medium">{message}</Text>}
        </View>
      </View>
    </BlurView>
  );
}
