import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { Line } from '@app-types/line.types';

interface Props {
  line: Line;
  onPress?: () => void;
}

export function LineCard({ line, onPress }: Props) {
  const color = line.color || '#06B6D4';
  const isActive = line.is_active;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={{ minHeight: 44 }}>
      <GlassCard style={{ overflow: 'hidden' }}>
        {/* Color accent top bar */}
        <View style={{ height: 2, backgroundColor: color, opacity: isActive ? 0.8 : 0.3 }} />

        <View style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {/* Line code badge */}
          <View style={{
            width: 46, height: 46, borderRadius: 13,
            backgroundColor: `${color}18`,
            borderWidth: 2, borderColor: `${color}45`,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ color, fontSize: 13, fontWeight: '900', letterSpacing: 0.3 }}>{line.code}</Text>
          </View>

          {/* Name + meta */}
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: '#F0F8FF', fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
              {line.name}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <MaterialCommunityIcons name="map-marker-outline" size={11} color="#475569" />
                <Text style={{ color: '#475569', fontSize: 11 }}>{line.stops_count} arrêts</Text>
              </View>
              {line.frequency_minutes && (
                <>
                  <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#334155' }} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <MaterialCommunityIcons name="clock-outline" size={11} color="#475569" />
                    <Text style={{ color: '#475569', fontSize: 11 }}>≈ {line.frequency_minutes} min</Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Status + chevron */}
          <View style={{ alignItems: 'center', gap: 6 }}>
            {!isActive && (
              <View style={{
                backgroundColor: 'rgba(100,116,139,0.12)', borderRadius: 6,
                borderWidth: 1, borderColor: 'rgba(100,116,139,0.2)',
                paddingHorizontal: 6, paddingVertical: 2,
              }}>
                <Text style={{ color: '#64748b', fontSize: 9, fontWeight: '700' }}>INACTIF</Text>
              </View>
            )}
            <MaterialCommunityIcons name="chevron-right" size={16} color="#334155" />
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
