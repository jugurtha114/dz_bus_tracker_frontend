import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { Stop } from '@app-types/stop.types';

interface Props {
  stop: Stop;
  onPress?: () => void;
  distance?: number; // meters
}

export function StopCard({ stop, onPress, distance }: Props) {
  const distLabel = distance != null
    ? distance < 1000 ? `${Math.round(distance)}m` : `${(distance / 1000).toFixed(1)}km`
    : null;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full bg-primary/15 border border-primary/30 items-center justify-center">
            <MaterialCommunityIcons name="map-marker" size={18} color="#06B6D4" />
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-text-primary font-semibold text-sm" numberOfLines={1}>{stop.name}</Text>
            <View className="flex-row items-center gap-2">
              <Text className="text-text-secondary text-xs">{stop.lines_count} ligne{stop.lines_count !== 1 ? 's' : ''}</Text>
              {distLabel && (
                <>
                  <Text className="text-text-secondary text-xs">·</Text>
                  <View className="flex-row items-center gap-1">
                    <MaterialCommunityIcons name="walk" size={12} color="#94a3b8" />
                    <Text className="text-text-secondary text-xs">{distLabel}</Text>
                  </View>
                </>
              )}
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
