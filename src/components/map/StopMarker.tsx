import React from 'react';
import { View, Text } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import type { Stop } from '@app-types/stop.types';

interface Props {
  stop: Stop;
  onPress?: () => void;
}

export function StopMarker({ stop, onPress }: Props) {
  return (
    <Marker
      coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
      onPress={onPress}
      anchor={{ x: 0.5, y: 1 }}
    >
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#00D4AA', borderWidth: 2, borderColor: '#fff' }} />
      </View>
      <Callout tooltip>
        <View style={{ backgroundColor: '#0A161E', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: 'rgba(33,196,93,0.2)', minWidth: 100 }}>
          <Text style={{ color: '#f1f5f3', fontWeight: '600', fontSize: 12 }} numberOfLines={2}>{stop.name}</Text>
        </View>
      </Callout>
    </Marker>
  );
}
