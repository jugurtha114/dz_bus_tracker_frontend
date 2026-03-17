import React, { useRef, useMemo, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import BottomSheet from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BusMarker } from '../../src/components/map/BusMarker';
import { MapControls } from '../../src/components/map/MapControls';
import { BusCard } from '../../src/components/cards/BusCard';
import { BottomSheetHandle } from '../../src/components/ui/BottomSheetHandle';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { DisruptionBanner } from '../../src/components/shared/DisruptionBanner';
import { AppBar } from '../../src/components/ui/AppBar';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { useNotificationsStore } from '../../src/stores/notifications.store';
import { useLocation } from '../../src/hooks/useLocation';

const ALGIERS = { latitude: 36.7538, longitude: 3.0588, latitudeDelta: 0.1, longitudeDelta: 0.1 };

export default function PassengerHomeScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['15%', '45%', '80%'], []);
  const { location } = useLocation();
  // Stable selectors — never call store methods inside selectors as they return new refs each render
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  useActiveBuses();

  const goToMyLocation = useCallback(() => {
    if (location) {
      mapRef.current?.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 500);
    }
  }, [location]);

  return (
    <View className="flex-1 bg-background-ultra">
      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={ALGIERS}
        customMapStyle={darkMapStyle}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {activeBuses.map((bus) => (
          <BusMarker key={bus.id} bus={bus} onPress={() => router.push(`/(passenger)/bus/${bus.id}` as never)} />
        ))}
      </MapView>

      {/* AppBar overlay */}
      <View className="absolute top-0 left-0 right-0">
        <AppBar
          variant="transparent"
          left={
            <View className="w-10 h-10 rounded-xl glass items-center justify-center">
              <MaterialCommunityIcons name="bus" size={20} color="#21c45d" />
            </View>
          }
          center={
            <TouchableOpacity onPress={() => router.push('/(passenger)/search' as never)} className="flex-row items-center gap-2 glass rounded-xl px-4 py-2 min-w-[200px]">
              <MaterialCommunityIcons name="magnify" size={16} color="#64748b" />
              <Text className="text-text-muted text-sm">Rechercher une ligne...</Text>
            </TouchableOpacity>
          }
          actions={[{
            icon: 'bell-outline',
            onPress: () => router.push('/(passenger)/notifications' as never),
            badge: unreadCount,
            accessibilityLabel: 'Notifications',
          }]}
        />
      </View>

      {/* Map Controls */}
      <MapControls onMyLocation={goToMyLocation} />

      {/* Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        backgroundStyle={{ backgroundColor: '#0A161E', borderTopWidth: 1, borderTopColor: 'rgba(33,196,93,0.15)' }}
        handleComponent={() => <BottomSheetHandle />}
      >
        <View className="flex-1 px-4">
          <DisruptionBanner count={0} route="/(passenger)/disruptions" />
          <SectionHeader
            title={`${activeBuses.length} bus actifs`}
            action={{ label: 'Voir tout', onPress: () => router.push('/(passenger)/search' as never) }}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pb-2" contentContainerStyle={{ gap: 12 }}>
            {activeBuses.map((bus) => (
              <View key={bus.id} style={{ width: 220 }}>
                <BusCard bus={bus} onPress={() => router.push(`/(passenger)/bus/${bus.id}` as never)} />
              </View>
            ))}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a1628' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0a1628' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a2f24' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#1e3a2a' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#050d12' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
