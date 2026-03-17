import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import { OccupancyBadge } from '@ui/OccupancyBadge';
import type { Bus } from '@app-types/bus.types';

interface Props {
  bus: Bus;
  onPress?: () => void;
  eta?: number; // minutes
}

export function BusCard({ bus, onPress, eta }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-xl glass-primary items-center justify-center">
            <MaterialCommunityIcons name="bus" size={20} color="#21c45d" />
          </View>
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-text-primary font-bold text-sm flex-1" numberOfLines={1}>
                {bus.license_plate}
              </Text>
              <OccupancyBadge level={bus.occupancy_level} count={bus.passenger_count} capacity={bus.capacity} />
            </View>
            <View className="flex-row items-center gap-2">
              <Text className="text-text-secondary text-xs">{bus.model}</Text>
              {eta != null && (
                <>
                  <Text className="text-text-secondary text-xs">·</Text>
                  <Text className="text-primary text-xs font-semibold">{eta} min</Text>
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
