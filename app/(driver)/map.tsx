import React, { useRef, useMemo } from 'react';
import { View } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { AppBar } from '../../src/components/ui/AppBar';
import { MapControls } from '../../src/components/map/MapControls';
import { BusMarker } from '../../src/components/map/BusMarker';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { useLocation } from '../../src/hooks/useLocation';

const ALGIERS = { latitude: 36.7538, longitude: 3.0588, latitudeDelta: 0.1, longitudeDelta: 0.1 };

export default function DriverMapScreen() {
  const mapRef = useRef<MapView>(null);
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  const { location } = useLocation();
  useActiveBuses();

  const goToMyLocation = () => {
    if (location) {
      mapRef.current?.animateToRegion({ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 500);
    }
  };

  return (
    <View className="flex-1">
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={ALGIERS} showsUserLocation showsMyLocationButton={false} customMapStyle={darkMapStyle}>
        {activeBuses.map((bus) => <BusMarker key={bus.id} bus={bus} />)}
      </MapView>
      <View className="absolute top-0 left-0 right-0">
        <AppBar title="Carte" variant="glass" />
      </View>
      <MapControls onMyLocation={goToMyLocation} />
    </View>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a1628' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a2f24' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#050d12' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];
