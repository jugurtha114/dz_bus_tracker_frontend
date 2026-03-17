import React, { useMemo } from 'react';
import { View } from 'react-native';
import { AppBar } from '../../src/components/ui/AppBar';
import { MapControls } from '../../src/components/map/MapControls';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { MapWrapper } from '../../src/components/map/MapWrapper';

export default function DriverMapScreen() {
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
        <AppBar title="Carte" variant="glass" />
      </View>
      <View style={{ position: 'absolute', bottom: 100, right: 16, zIndex: 1000 }}>
        <MapControls />
      </View>
    </View>
  );
}
