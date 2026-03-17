import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';

interface Props {
  icon: string;
  label: string;
  value: string | number;
  trend?: { value: number; label: string };
  iconColor?: string;
}

export function StatCard({ icon, label, value, trend, iconColor = '#21c45d' }: Props) {
  return (
    <GlassCard className="p-4 gap-3 flex-1">
      <View className="w-10 h-10 rounded-xl glass-primary items-center justify-center">
        <MaterialCommunityIcons name={icon as never} size={20} color={iconColor} />
      </View>
      <View className="gap-1">
        <Text className="text-text-secondary text-xs uppercase tracking-wider font-bold">{label}</Text>
        <Text className="text-text-primary font-black text-2xl">{value}</Text>
        {trend && (
          <View className="flex-row items-center gap-1">
            <MaterialCommunityIcons
              name={trend.value >= 0 ? 'trending-up' : 'trending-down'}
              size={14}
              color={trend.value >= 0 ? '#21c45d' : '#ef4444'}
            />
            <Text className={`text-xs font-medium ${trend.value >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}
            </Text>
          </View>
        )}
      </View>
    </GlassCard>
  );
}
