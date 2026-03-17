import React, { useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { DangerButton } from '../../src/components/ui/DangerButton';
import { BusMarker } from '../../src/components/map/BusMarker';
import { useLocation } from '../../src/hooks/useLocation';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { useAuthStore } from '../../src/stores/auth.store';
import { TrackingService } from '../../src/services/tracking.service';
import { BusService } from '../../src/services/bus.service';

const ALGIERS = { latitude: 36.7538, longitude: 3.0588, latitudeDelta: 0.05, longitudeDelta: 0.05 };

export default function DriverTrackingScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const { activeTrip, setActiveTrip, setIsTracking } = useTrackingStore();
  const { location } = useLocation({ watch: true, distanceInterval: 50, timeInterval: 15000 });
  const locationRef = useRef(location);
  locationRef.current = location;

  // Send location every 15s
  useEffect(() => {
    if (!activeTrip?.bus_details?.id) return;
    const busId = activeTrip.bus_details.id;
    setIsTracking(true);
    const interval = setInterval(() => {
      const loc = locationRef.current;
      if (loc) {
        BusService.updateLocation(busId, { latitude: loc.latitude, longitude: loc.longitude, heading: loc.heading, speed: loc.speed }).catch(() => {});
      }
    }, 15000);
    return () => { clearInterval(interval); setIsTracking(false); };
  }, [activeTrip?.bus_details?.id]);

  // Follow location on map
  useEffect(() => {
    if (location) {
      mapRef.current?.animateToRegion({ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 1000);
    }
  }, [location]);

  const endTrip = async () => {
    if (!activeTrip) return;
    try {
      await TrackingService.endTrip(activeTrip.id);
      setActiveTrip(null);
      router.back();
    } catch {}
  };

  return (
    <View className="flex-1 bg-background-ultra">
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={ALGIERS} showsUserLocation showsMyLocationButton={false} customMapStyle={darkMapStyle} />
      <SafeAreaView className="absolute top-0 left-0 right-0" edges={['top']}>
        <View className="px-4 py-3 flex-row items-center gap-3">
          <GlassCard className="flex-row items-center gap-2 px-4 py-2">
            <View className="w-2 h-2 rounded-full bg-green-400" />
            <Text className="text-primary font-semibold text-sm">GPS Actif</Text>
            {location && <Text className="text-text-secondary text-xs">{Math.round(location.speed ?? 0)} km/h</Text>}
          </GlassCard>
        </View>
      </SafeAreaView>
      <View className="absolute bottom-8 left-4 right-4 gap-3">
        <TouchableOpacity
          onPress={() => router.push('/(driver)/passenger-counter' as never)}
          className="glass rounded-xl p-4 flex-row items-center gap-3"
        >
          <MaterialCommunityIcons name="account-group" size={20} color="#21c45d" />
          <View className="flex-1">
            <Text className="text-text-primary font-semibold">Passagers</Text>
            <Text className="text-primary font-black text-xl">{activeTrip?.passenger_count ?? 0}</Text>
          </View>
          <MaterialCommunityIcons name="pencil" size={16} color="#64748b" />
        </TouchableOpacity>
        <DangerButton label="Terminer le trajet" onPress={endTrip} icon="stop-circle" />
      </View>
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
