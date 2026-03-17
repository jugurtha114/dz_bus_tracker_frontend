import React from 'react';
import { Platform } from 'react-native';

// Shared bus shape used by both native and web renderers
interface Bus {
  id: string;
  license_plate: string;
  model: string;
  // Native fields (react-native-maps BusMarker uses these)
  latitude?: number | null;
  longitude?: number | null;
  // Web fields (WebMapView uses these — mapped from latitude/longitude below)
  current_latitude?: number | null;
  current_longitude?: number | null;
  occupancy_percentage?: number;
  current_speed?: number;
  heading?: number;
  // Other fields forwarded to native BusMarker
  [key: string]: unknown;
}

interface Stop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

interface Props {
  buses: Bus[];
  onBusPress: (id: string) => void;
  style?: any;
  userLocation?: { latitude: number; longitude: number } | null;
  routeCoords?: [number, number][];
  stops?: Stop[];
  showUserLocation?: boolean;
}

export function MapWrapper(props: Props) {
  if (Platform.OS === 'web') {
    // Map native lat/lng field names to the ones WebMapView expects
    const webBuses = props.buses.map((b) => ({
      ...b,
      current_latitude: b.current_latitude ?? b.latitude,
      current_longitude: b.current_longitude ?? b.longitude,
    }));

    // Dynamic require to avoid bundling Leaflet on native
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { WebMapView } = require('./WebMapView') as typeof import('./WebMapView');
    return (
      <WebMapView
        buses={webBuses}
        onBusPress={props.onBusPress}
        style={props.style}
        userLocation={props.userLocation}
        routeCoords={props.routeCoords}
        stops={props.stops}
        showUserLocation={props.showUserLocation}
      />
    );
  }

  // Native: use react-native-maps
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const MapView = require('react-native-maps').default as React.ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { PROVIDER_GOOGLE } = require('react-native-maps') as { PROVIDER_GOOGLE: string };
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { BusMarker } = require('./BusMarker') as typeof import('./BusMarker');

  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={props.style ?? { flex: 1 }}
      initialRegion={{
        latitude: 36.7538,
        longitude: 3.0588,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      }}
    >
      {props.buses.map((bus) => (
        <BusMarker key={bus.id} bus={bus as any} onPress={() => props.onBusPress(bus.id)} />
      ))}
    </MapView>
  );
}
