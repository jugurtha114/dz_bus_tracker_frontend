import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../../src/components/ui/ScreenContainer';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { BusCard } from '../../../src/components/cards/BusCard';
import { PrimaryButton } from '../../../src/components/ui/PrimaryButton';
import { SectionHeader } from '../../../src/components/ui/SectionHeader';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StopService } from '../../../src/services/stop.service';
import type { Stop } from '../../../src/types/stop.types';
import type { Bus } from '../../../src/types/bus.types';

export default function StopDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [stop, setStop] = useState<Stop | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);

  useEffect(() => {
    StopService.getById(id).then(setStop).catch(() => {});
    StopService.getBusesAtStop(id).then(setBuses).catch(() => {});
  }, [id]);

  if (!stop) return <ScreenContainer><AppBar title="Arrêt" showBack variant="glass" /></ScreenContainer>;

  return (
    <ScreenContainer scrollable>
      <AppBar title={stop.name} showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard variant="primary" className="p-5">
          <View className="flex-row items-center gap-3">
            <View className="w-12 h-12 rounded-full bg-primary/15 border-2 border-primary/30 items-center justify-center">
              <MaterialCommunityIcons name="map-marker" size={24} color="#21c45d" />
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-black text-xl">{stop.name}</Text>
              <Text className="text-text-secondary text-sm">{stop.code}</Text>
              {stop.address && <Text className="text-text-muted text-xs mt-1">{stop.address}</Text>}
            </View>
          </View>
        </GlassCard>

        {buses.length > 0 && (
          <View className="gap-3">
            <SectionHeader title={`${buses.length} bus à cet arrêt`} />
            {buses.map((b) => <BusCard key={b.id} bus={b} onPress={() => router.push(`/(passenger)/bus/${b.id}` as never)} />)}
          </View>
        )}

        <PrimaryButton
          label="Signaler l'attente"
          onPress={() => router.push({ pathname: '/(passenger)/waiting-report', params: { stopId: id } } as never)}
          icon="account-group"
        />
      </View>
    </ScreenContainer>
  );
}
