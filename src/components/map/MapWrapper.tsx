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
  followBusId?: string | null;
  selectedBusId?: string | null;
  showTraffic?: boolean;
}

function occPct(bus: Bus): number {
  const raw = bus as Record<string, unknown>;
  const cap = raw.capacity as number | undefined;
  const count = raw.passenger_count as number | undefined;
  if (cap && cap > 0 && count != null) {
    return Math.round((count / cap) * 100);
  }
  const lvl = raw.occupancy_level as string | undefined;
  if (lvl === 'high') return 85;
  if (lvl === 'medium') return 55;
  return 25;
}

export function MapWrapper(props: Props) {
  // Hooks must be called unconditionally (before any conditional return)
  const mapRef = React.useRef<any>(null);

  // Follow selected bus — animate camera when followBusId changes (native only)
  React.useEffect(() => {
    if (Platform.OS === 'web' || !props.followBusId || !mapRef.current) return;
    const bus = props.buses.find((b) => b.id === props.followBusId);
    if (bus?.latitude != null && bus?.longitude != null) {
      mapRef.current.animateToRegion({
        latitude: bus.latitude as number,
        longitude: bus.longitude as number,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 600);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.followBusId]);

  if (Platform.OS === 'web') {
    // Map native lat/lng field names to the ones WebMapView expects
    const webBuses = props.buses.map((b) => ({
      ...b,
      current_latitude: b.current_latitude ?? b.latitude,
      current_longitude: b.current_longitude ?? b.longitude,
      current_speed: (b as any).current_speed ?? b.speed,
      occupancy_percentage: (b as any).occupancy_percentage ?? occPct(b),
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
        followBusId={props.followBusId}
        selectedBusId={props.selectedBusId}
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
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { RoutePolyline } = require('./RoutePolyline') as typeof import('./RoutePolyline');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { StopMarker } = require('./StopMarker') as typeof import('./StopMarker');

  const routeCoordinates = props.routeCoords?.map(([lat, lng]) => ({ latitude: lat, longitude: lng }));

  return (
    <MapView
      ref={mapRef}
      provider={PROVIDER_GOOGLE}
      style={props.style ?? { flex: 1 }}
      showsUserLocation={props.showUserLocation === true}
      followsUserLocation={false}
      showsTraffic={props.showTraffic === true}
      initialRegion={{
        latitude: props.userLocation?.latitude ?? 36.7538,
        longitude: props.userLocation?.longitude ?? 3.0588,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      }}
    >
      {/* Route polyline */}
      {routeCoordinates && routeCoordinates.length >= 2 && (
        <RoutePolyline coordinates={routeCoordinates} color="#06B6D4" width={4} />
      )}

      {/* Stop markers */}
      {props.stops?.map((stop) => (
        <StopMarker key={stop.id} stop={stop as any} />
      ))}

      {/* Bus markers */}
      {props.buses.map((bus) => (
        <BusMarker
          key={bus.id}
          bus={bus as any}
          onPress={() => props.onBusPress(bus.id)}
          selected={bus.id === props.selectedBusId}
        />
      ))}
    </MapView>
  );
}
