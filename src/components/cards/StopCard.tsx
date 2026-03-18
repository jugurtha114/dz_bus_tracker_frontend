import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { Stop } from '@app-types/stop.types';

interface Props {
  stop: Stop;
  onPress?: () => void;
  distance?: number; // meters
}

export function StopCard({ stop, onPress, distance }: Props) {
  const distLabel = distance != null
    ? distance < 1000 ? `${Math.round(distance)} m` : `${(distance / 1000).toFixed(1)} km`
    : null;
  const waitingCount = stop.waiting_count ?? 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={{ minHeight: 44 }}>
      <GlassCard style={{ padding: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {/* Icon */}
          <View style={{
            width: 42, height: 42, borderRadius: 13,
            backgroundColor: 'rgba(6,182,212,0.1)',
            borderWidth: 1, borderColor: 'rgba(6,182,212,0.25)',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <MaterialCommunityIcons name="map-marker" size={20} color="#06B6D4" />
          </View>

          {/* Info */}
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: '#F0F8FF', fontWeight: '700', fontSize: 13 }} numberOfLines={1}>
              {stop.name}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {stop.code && (
                <Text style={{ color: '#334155', fontSize: 10, fontWeight: '600' }}>{stop.code}</Text>
              )}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <MaterialCommunityIcons name="bus" size={10} color="#475569" />
                <Text style={{ color: '#475569', fontSize: 11 }}>
                  {stop.lines_count} ligne{stop.lines_count !== 1 ? 's' : ''}
                </Text>
              </View>
              {distLabel && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <MaterialCommunityIcons name="walk" size={10} color="#475569" />
                  <Text style={{ color: '#475569', fontSize: 11 }}>{distLabel}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Waiting count badge */}
          {waitingCount > 0 && (
            <View style={{
              backgroundColor: 'rgba(245,158,11,0.1)',
              borderRadius: 8, borderWidth: 1, borderColor: 'rgba(245,158,11,0.25)',
              paddingHorizontal: 7, paddingVertical: 3,
              flexDirection: 'row', alignItems: 'center', gap: 3,
            }}>
              <MaterialCommunityIcons name="account-group" size={10} color="#F59E0B" />
              <Text style={{ color: '#F59E0B', fontSize: 10, fontWeight: '700' }}>{waitingCount}</Text>
            </View>
          )}

          <MaterialCommunityIcons name="chevron-right" size={16} color="#334155" />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
