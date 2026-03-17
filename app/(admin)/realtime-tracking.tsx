import React, { useRef, useMemo } from 'react';
import { View, Text } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { AppBar } from '../../src/components/ui/AppBar';
import { BusMarker } from '../../src/components/map/BusMarker';
import { MapControls } from '../../src/components/map/MapControls';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';

const ALGIERS = { latitude: 36.7538, longitude: 3.0588, latitudeDelta: 0.15, longitudeDelta: 0.15 };

export default function RealtimeTrackingScreen() {
  const mapRef = useRef<MapView>(null);
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  useActiveBuses();

  return (
    <View className="flex-1">
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={ALGIERS} showsUserLocation={false} showsMyLocationButton={false} customMapStyle={darkMapStyle}>
        {activeBuses.map((bus) => <BusMarker key={bus.id} bus={bus} />)}
      </MapView>
      <View className="absolute top-0 left-0 right-0">
        <AppBar title="Suivi temps réel" showBack variant="glass" />
      </View>
      <View className="absolute bottom-8 left-4">
        <GlassCard className="px-4 py-2 flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-full bg-green-400" />
          <Text className="text-text-primary text-sm font-semibold">{activeBuses.length} bus actifs</Text>
        </GlassCard>
      </View>
      <MapControls />
    </View>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a1628' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a2f24' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#050d12' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];
