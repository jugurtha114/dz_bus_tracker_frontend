import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import { StatusBadge } from '@ui/StatusBadge';
import type { Trip } from '@app-types/trip.types';

interface Props {
  trip: Trip;
  onPress?: () => void;
}

function formatDuration(seconds?: number): string {
  if (!seconds) return '--';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function TripCard({ trip, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4 gap-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <MaterialCommunityIcons name="bus-clock" size={16} color="#06B6D4" />
            <Text className="text-text-secondary text-xs">
              {new Date(trip.started_at).toLocaleDateString('fr-DZ', { day: '2-digit', month: 'short' })}
            </Text>
          </View>
          <StatusBadge status={trip.status as 'active' | 'pending' | 'inactive'} />
        </View>
        <View className="flex-row gap-4">
          <View className="items-center gap-1">
            <MaterialCommunityIcons name="timer-outline" size={14} color="#94a3b8" />
            <Text className="text-text-secondary text-xs">Durée</Text>
            <Text className="text-text-primary font-bold text-sm">{formatDuration(trip.duration_seconds)}</Text>
          </View>
          <View className="w-px bg-white/10" />
          <View className="items-center gap-1">
            <MaterialCommunityIcons name="map-marker-distance" size={14} color="#94a3b8" />
            <Text className="text-text-secondary text-xs">Distance</Text>
            <Text className="text-text-primary font-bold text-sm">
              {trip.distance_km != null ? `${trip.distance_km.toFixed(1)} km` : '--'}
            </Text>
          </View>
          <View className="w-px bg-white/10" />
          <View className="items-center gap-1">
            <MaterialCommunityIcons name="account-group-outline" size={14} color="#94a3b8" />
            <Text className="text-text-secondary text-xs">Passagers</Text>
            <Text className="text-text-primary font-bold text-sm">{trip.passenger_count}</Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
