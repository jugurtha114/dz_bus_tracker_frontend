import React from 'react';
import { View, Text } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Bus } from '@app-types/bus.types';

interface Props {
  bus: Bus;
  onPress?: () => void;
  selected?: boolean;
}

const occupancyColors = { low: '#06B6D4', medium: '#f59e0b', high: '#ef4444' };

export function BusMarker({ bus, onPress, selected = false }: Props) {
  if (bus.latitude == null || bus.longitude == null) return null;
  const color = occupancyColors[bus.occupancy_level] ?? '#06B6D4';

  return (
    <Marker
      coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
      onPress={onPress}
      anchor={{ x: 0.5, y: 0.5 }}
    >
      <View
        style={{
          backgroundColor: selected ? `${color}40` : `${color}20`,
          borderWidth: selected ? 3 : 2,
          borderColor: color,
          borderRadius: 20,
          width: selected ? 48 : 40,
          height: selected ? 48 : 40,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: color,
          shadowOffset: { width: 0, height: selected ? 4 : 2 },
          shadowOpacity: selected ? 0.8 : 0.5,
          shadowRadius: selected ? 10 : 6,
          elevation: selected ? 10 : 6,
        }}
      >
        <MaterialCommunityIcons name="bus" size={selected ? 24 : 20} color={color} />
      </View>
      <Callout tooltip>
        <View style={{ backgroundColor: '#060F1E', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: 'rgba(6,182,212,0.25)', minWidth: 120 }}>
          <Text style={{ color: '#f1f5f3', fontWeight: '700', fontSize: 13 }}>{bus.license_plate}</Text>
          <Text style={{ color: '#94a3b8', fontSize: 11, marginTop: 2 }}>{bus.passenger_count ?? 0}/{bus.capacity} passagers</Text>
        </View>
      </Callout>
    </Marker>
  );
}
