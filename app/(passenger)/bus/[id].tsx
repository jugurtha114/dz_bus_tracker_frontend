import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../../src/components/ui/ScreenContainer';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { OccupancyBadge } from '../../../src/components/ui/OccupancyBadge';
import { StatusBadge } from '../../../src/components/ui/StatusBadge';
import { PrimaryButton } from '../../../src/components/ui/PrimaryButton';
import { InfoRow } from '../../../src/components/ui/InfoRow';
import { SkeletonLoader } from '../../../src/components/ui/SkeletonLoader';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BusService } from '../../../src/services/bus.service';
import type { Bus } from '../../../src/types/bus.types';

export default function BusDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [bus, setBus] = useState<Bus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    BusService.getById(id).then(setBus).catch(() => {}).finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) return (
    <ScreenContainer><AppBar title="Bus" showBack variant="glass" />
      <View className="px-4 pt-4 gap-3">
        <SkeletonLoader height={120} borderRadius={12} />
        <SkeletonLoader height={200} borderRadius={12} />
      </View>
    </ScreenContainer>
  );

  if (!bus) return (
    <ScreenContainer><AppBar title="Bus" showBack variant="glass" />
      <View className="flex-1 items-center justify-center"><Text className="text-text-secondary">Bus introuvable</Text></View>
    </ScreenContainer>
  );

  return (
    <ScreenContainer scrollable>
      <AppBar title={bus.license_plate} showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard variant="primary" className="p-5">
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-xl glass-primary items-center justify-center">
              <MaterialCommunityIcons name="bus" size={28} color="#21c45d" />
            </View>
            <View className="flex-1 gap-2">
              <Text className="text-text-primary font-black text-xl">{bus.license_plate}</Text>
              <View className="flex-row gap-2">
                <OccupancyBadge level={bus.occupancy_level} count={bus.passenger_count} capacity={bus.capacity} />
                <StatusBadge status={bus.status as 'active' | 'inactive' | 'maintenance'} />
              </View>
            </View>
          </View>
        </GlassCard>

        <GlassCard className="px-4 py-2">
          <InfoRow icon="bus-side" label="Modèle" value={bus.model} />
          <InfoRow icon="account-group-outline" label="Capacité" value={`${bus.capacity} passagers`} />
          <InfoRow icon="account-multiple" label="Passagers actuels" value={String(bus.passenger_count ?? 0)} />
          {bus.speed != null && <InfoRow icon="speedometer" label="Vitesse" value={`${Math.round(bus.speed)} km/h`} />}
        </GlassCard>

        <PrimaryButton
          label="Suivre ce bus"
          onPress={() => router.push(`/(passenger)/bus/tracking/${bus.id}` as never)}
          icon="map-marker-path"
        />
      </View>
    </ScreenContainer>
  );
}
