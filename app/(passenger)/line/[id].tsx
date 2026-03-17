import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../../src/components/ui/ScreenContainer';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { BusCard } from '../../../src/components/cards/BusCard';
import { StopCard } from '../../../src/components/cards/StopCard';
import { SectionHeader } from '../../../src/components/ui/SectionHeader';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineService } from '../../../src/services/line.service';
import type { LineDetail } from '../../../src/types/line.types';
import type { Bus } from '../../../src/types/bus.types';

export default function LineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [line, setLine] = useState<LineDetail | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);

  useEffect(() => {
    LineService.getById(id).then(setLine).catch(() => {});
    LineService.getActiveBuses(id).then(setBuses).catch(() => {});
  }, [id]);

  if (!line) return <ScreenContainer><AppBar title="Ligne" showBack variant="glass" /></ScreenContainer>;

  return (
    <ScreenContainer scrollable>
      <AppBar title={`Ligne ${line.code}`} showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard variant="primary" className="p-5">
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-xl items-center justify-center" style={{ backgroundColor: `${line.color}20`, borderWidth: 2, borderColor: line.color }}>
              <Text className="font-black text-lg" style={{ color: line.color }}>{line.code}</Text>
            </View>
            <View className="flex-1 gap-1">
              <Text className="text-text-primary font-black text-xl">{line.name}</Text>
              <Text className="text-text-secondary text-sm">{line.stops_count} arrêts · {buses.length} bus actifs</Text>
            </View>
          </View>
        </GlassCard>

        {buses.length > 0 && (
          <View className="gap-3">
            <SectionHeader title="Bus actifs" />
            {buses.map((b) => <BusCard key={b.id} bus={b} onPress={() => router.push(`/(passenger)/bus/${b.id}` as never)} />)}
          </View>
        )}

        {line.stops_details?.length > 0 && (
          <View className="gap-3">
            <SectionHeader title="Arrêts" />
            {line.stops_details.map((s) => <StopCard key={s.id} stop={s} onPress={() => router.push(`/(passenger)/stop/${s.id}` as never)} />)}
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
