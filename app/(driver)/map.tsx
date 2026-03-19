import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { AppBar } from '../../src/components/ui/AppBar';
import { MapControls } from '../../src/components/map/MapControls';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { MapWrapper } from '../../src/components/map/MapWrapper';
import { useLocation } from '../../src/hooks/useLocation';

export default function DriverMapScreen() {
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  useActiveBuses();
  const { location: userLocation } = useLocation({ watch: false });
  const [topBarHeight, setTopBarHeight] = useState(90);

  return (
    <View style={{ flex: 1 }}>
      <MapWrapper
        buses={activeBuses as any}
        onBusPress={() => {}}
        style={{ flex: 1 }}
        userLocation={userLocation}
        showUserLocation={!!userLocation}
      />
      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }}
        onLayout={(e) => setTopBarHeight(e.nativeEvent.layout.height)}
      >
        <AppBar title="Carte" variant="glass" />
      </View>
      {activeBuses.length > 0 && (
        <View style={{
          position: 'absolute', top: topBarHeight + 8, left: 16, zIndex: 1000,
          backgroundColor: 'rgba(6,15,30,0.88)', borderRadius: 12,
          borderWidth: 1, borderColor: 'rgba(6,182,212,0.25)',
          paddingHorizontal: 12, paddingVertical: 7,
          flexDirection: 'row', alignItems: 'center', gap: 6,
        }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' }} />
          <Text style={{ color: '#F0F8FF', fontSize: 12, fontWeight: '700' }}>
            {activeBuses.length} bus actifs
          </Text>
        </View>
      )}
      <View style={{ position: 'absolute', bottom: 100, right: 16, zIndex: 1000 }}>
        <MapControls />
      </View>
    </View>
  );
}
