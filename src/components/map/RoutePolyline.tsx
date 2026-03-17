import React from 'react';
import { Polyline } from 'react-native-maps';

interface Props {
  coordinates: { latitude: number; longitude: number }[];
  color?: string;
  width?: number;
}

export function RoutePolyline({ coordinates, color = '#06B6D4', width = 3 }: Props) {
  if (coordinates.length < 2) return null;
  return (
    <Polyline
      coordinates={coordinates}
      strokeColor={color}
      strokeWidth={width}
      lineDashPattern={undefined}
    />
  );
}
