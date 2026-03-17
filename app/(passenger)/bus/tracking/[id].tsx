import React from 'react';
import { View, Text, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AppBar } from '../../../../src/components/ui/AppBar';
import { GlassCard } from '../../../../src/components/ui/GlassCard';
import { OccupancyBadge } from '../../../../src/components/ui/OccupancyBadge';
import { MapWrapper } from '../../../../src/components/map/MapWrapper';
import { useBusesStore } from '../../../../src/stores/buses.store';

const ALGIERS = { latitude: 36.7538, longitude: 3.0588, latitudeDelta: 0.05, longitudeDelta: 0.05 };

export default function BusTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bus = useBusesStore((s) => s.getBus(id));
  const buses = bus ? [bus] : [];

  return (
    <View style={{ flex: 1, backgroundColor: '#030D1A' }}>
      <MapWrapper
        buses={buses as any}
        onBusPress={() => {}}
        style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }}>
        <AppBar title="Suivi du bus" showBack variant="glass" subtitle={bus?.license_plate} />
      </View>
      {bus && (
        <View style={{ position: 'absolute', bottom: 8, left: 16, right: 16, zIndex: 1000 }}>
          <GlassCard className="p-4 flex-row items-center gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-text-primary font-bold">{bus.license_plate}</Text>
              <Text className="text-text-secondary text-xs">{bus.model}</Text>
            </View>
            <OccupancyBadge level={bus.occupancy_level} count={bus.passenger_count} capacity={bus.capacity} />
            {bus.speed != null && <Text className="text-primary font-bold text-sm">{Math.round(bus.speed)} km/h</Text>}
          </GlassCard>
        </View>
      )}
    </View>
  );
}
