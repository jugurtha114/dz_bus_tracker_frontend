import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  onMyLocation?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

export function MapControls({ onMyLocation, onZoomIn, onZoomOut }: Props) {
  return (
    <View className="absolute right-4 bottom-24 gap-3">
      {onMyLocation && (
        <TouchableOpacity
          onPress={onMyLocation}
          className="w-12 h-12 glass rounded-xl items-center justify-center"
          style={{ shadowColor: '#00D4AA', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 }}
          accessibilityLabel="Ma position"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="crosshairs-gps" size={22} color="#00D4AA" />
        </TouchableOpacity>
      )}
      {onZoomIn && (
        <TouchableOpacity
          onPress={onZoomIn}
          className="w-12 h-12 glass-card rounded-xl items-center justify-center"
          accessibilityLabel="Zoom avant"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="plus" size={20} color="#f1f5f3" />
        </TouchableOpacity>
      )}
      {onZoomOut && (
        <TouchableOpacity
          onPress={onZoomOut}
          className="w-12 h-12 glass-card rounded-xl items-center justify-center"
          accessibilityLabel="Zoom arrière"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="minus" size={20} color="#f1f5f3" />
        </TouchableOpacity>
      )}
    </View>
  );
}
