import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AppBar } from '../../../../src/components/ui/AppBar';
import { GlassCard } from '../../../../src/components/ui/GlassCard';
import { OccupancyBadge } from '../../../../src/components/ui/OccupancyBadge';
import { MapWrapper } from '../../../../src/components/map/MapWrapper';
import { useBusesStore } from '../../../../src/stores/buses.store';
import { useLinesStore } from '../../../../src/stores/lines.store';

export default function BusTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bus = useBusesStore((s) => s.getBus(id));
  const buses = bus ? [bus] : [];

  const getLine = useLinesStore((s) => s.getLine);
  const allStops = useLinesStore((s) => s.stops);

  // Build route coords and stop list from the bus's current line
  const { routeCoords, lineStops } = useMemo(() => {
    if (!bus?.current_line) return { routeCoords: undefined, lineStops: undefined };

    const line = getLine(bus.current_line);
    if (!line) return { routeCoords: undefined, lineStops: undefined };

    // Resolve stop IDs to full stop objects with coordinates
    const resolved = line.stops
      .map((stopId) => allStops.find((s) => s.id === stopId))
      .filter((s): s is NonNullable<typeof s> => !!s && s.latitude != null && s.longitude != null);

    if (resolved.length < 2) return { routeCoords: undefined, lineStops: undefined };

    const coords: [number, number][] = resolved.map((s) => [s.latitude, s.longitude]);

    return { routeCoords: coords, lineStops: resolved };
  }, [bus?.current_line, getLine, allStops]);

  return (
    <View style={{ flex: 1, backgroundColor: '#030D1A' }}>
      <MapWrapper
        buses={buses as any}
        onBusPress={() => {}}
        style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        routeCoords={routeCoords}
        stops={lineStops}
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
