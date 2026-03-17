import React, { useRef } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { AppBar } from '../../../../src/components/ui/AppBar';
import { GlassCard } from '../../../../src/components/ui/GlassCard';
import { OccupancyBadge } from '../../../../src/components/ui/OccupancyBadge';
import { BusMarker } from '../../../../src/components/map/BusMarker';
import { MapControls } from '../../../../src/components/map/MapControls';
import { useBusesStore } from '../../../../src/stores/buses.store';

const ALGIERS = { latitude: 36.7538, longitude: 3.0588, latitudeDelta: 0.05, longitudeDelta: 0.05 };

export default function BusTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mapRef = useRef<MapView>(null);
  const bus = useBusesStore((s) => s.getBus(id));

  const goToBus = () => {
    if (bus?.latitude && bus?.longitude) {
      mapRef.current?.animateToRegion({ latitude: bus.latitude, longitude: bus.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 500);
    }
  };

  return (
    <View className="flex-1 bg-background-ultra">
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={ALGIERS} showsUserLocation showsMyLocationButton={false} customMapStyle={darkMapStyle}>
        {bus && <BusMarker bus={bus} />}
      </MapView>
      <View className="absolute top-0 left-0 right-0">
        <AppBar title="Suivi du bus" showBack variant="glass" subtitle={bus?.license_plate} />
      </View>
      <MapControls onMyLocation={goToBus} />
      {bus && (
        <View className="absolute bottom-8 left-4 right-4">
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

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a1628' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a2f24' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#050d12' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];
