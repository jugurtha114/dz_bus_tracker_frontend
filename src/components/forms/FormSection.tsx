import React from 'react';
import { View, Text } from 'react-native';
import { GlassCard } from '@ui/GlassCard';

interface Props {
  title?: string;
  children: React.ReactNode;
}

export function FormSection({ title, children }: Props) {
  return (
    <View className="gap-3">
      {title && <Text className="text-text-secondary text-xs uppercase tracking-wider font-bold px-1">{title}</Text>}
      <GlassCard className="p-4 gap-4">
        {children}
      </GlassCard>
    </View>
  );
}
