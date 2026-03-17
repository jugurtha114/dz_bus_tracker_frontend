import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { MapWrapper } from '../../src/components/map/MapWrapper';

export default function RealtimeTrackingScreen() {
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  useActiveBuses();

  return (
    <View className="flex-1">
      <MapWrapper
        buses={activeBuses as any}
        onBusPress={() => {}}
        style={{ flex: 1 }}
      />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }}>
        <AppBar title="Suivi temps réel" showBack variant="glass" />
      </View>
      <View style={{ position: 'absolute', bottom: 32, left: 16, zIndex: 1000 }}>
        <GlassCard className="px-4 py-2 flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-full bg-primary" />
          <Text className="text-text-primary text-sm font-semibold">
            {activeBuses.length} bus actifs
          </Text>
        </GlassCard>
      </View>
    </View>
  );
}
