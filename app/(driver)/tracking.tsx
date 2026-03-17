import React, { useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { DangerButton } from '../../src/components/ui/DangerButton';
import { useLocation } from '../../src/hooks/useLocation';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { useAuthStore } from '../../src/stores/auth.store';
import { TrackingService } from '../../src/services/tracking.service';
import { BusService } from '../../src/services/bus.service';
import { MapWrapper } from '../../src/components/map/MapWrapper';

export default function DriverTrackingScreen() {
  const router = useRouter();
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
        BusService.updateLocation(busId, {
          latitude: loc.latitude,
          longitude: loc.longitude,
          heading: loc.heading,
          speed: loc.speed,
        }).catch(() => {});
      }
    }, 15000);
    return () => {
      clearInterval(interval);
      setIsTracking(false);
    };
  }, [activeTrip?.bus_details?.id]);

  const endTrip = async () => {
    if (!activeTrip) return;
    try {
      await TrackingService.endTrip(activeTrip.id);
      setActiveTrip(null);
      router.replace('/(driver)' as never);
    } catch {}
  };

  // Current driver location as a single-item bus list so the map centres on it
  const driverBuses = location
    ? [
        {
          id: 'driver-location',
          license_plate: '',
          model: '',
          latitude: location.latitude,
          longitude: location.longitude,
        },
      ]
    : [];

  return (
    <View className="flex-1 bg-background-ultra">
      <MapWrapper
        buses={driverBuses as any}
        onBusPress={() => {}}
        style={{ flex: 1 }}
      />
      <SafeAreaView style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }} edges={['top']}>
        <View className="px-4 py-3 flex-row items-center gap-3">
          <GlassCard className="flex-row items-center gap-2 px-4 py-2">
            <View className="w-2 h-2 rounded-full bg-primary" />
            <Text className="text-primary font-semibold text-sm">GPS Actif</Text>
            {location && (
              <Text className="text-text-secondary text-xs">
                {Math.round(location.speed ?? 0)} km/h
              </Text>
            )}
          </GlassCard>
        </View>
      </SafeAreaView>
      <View style={{ position: 'absolute', bottom: 32, left: 16, right: 16, zIndex: 1000, gap: 12 }}>
        <TouchableOpacity
          onPress={() => router.push('/(driver)/passenger-counter' as never)}
          className="glass rounded-xl p-4 flex-row items-center gap-3"
        >
          <MaterialCommunityIcons name="account-group" size={20} color="#06B6D4" />
          <View className="flex-1">
            <Text className="text-text-primary font-semibold">Passagers</Text>
            <Text className="text-primary font-black text-xl">
              {activeTrip?.passenger_count ?? 0}
            </Text>
          </View>
          <MaterialCommunityIcons name="pencil" size={16} color="#64748b" />
        </TouchableOpacity>
        <DangerButton label="Terminer le trajet" onPress={endTrip} icon="stop-circle" />
      </View>
    </View>
  );
}
