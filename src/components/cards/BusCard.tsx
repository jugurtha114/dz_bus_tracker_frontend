import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import { OccupancyBadge } from '@ui/OccupancyBadge';
import { ProgressBar } from '@ui/ProgressBar';
import type { Bus } from '@app-types/bus.types';

interface Props {
  bus: Bus;
  onPress?: () => void;
  eta?: number; // minutes
}

export function BusCard({ bus, onPress, eta }: Props) {
  const occupancyRatio = bus.capacity > 0 ? (bus.passenger_count ?? 0) / bus.capacity : 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={{ minHeight: 44 }}>
      <GlassCard variant="card" style={{ overflow: 'hidden' }}>
        {/* Teal accent border-top */}
        <View style={{ height: 2, backgroundColor: '#00D4AA', opacity: 0.6 }} />
        <View style={{ padding: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {/* Bus icon badge */}
            <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: 'rgba(0,212,170,0.10)', borderWidth: 1, borderColor: 'rgba(0,212,170,0.22)', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name="bus" size={22} color="#00D4AA" />
            </View>

            {/* Info */}
            <View style={{ flex: 1, gap: 3 }}>
              {/* License plate row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: '#00D4AA', fontSize: 15, fontWeight: '800', letterSpacing: 1.5, fontVariant: ['tabular-nums'] }} numberOfLines={1}>
                  {bus.license_plate}
                </Text>
                <OccupancyBadge level={bus.occupancy_level} count={bus.passenger_count} capacity={bus.capacity} />
              </View>

              {/* Model + ETA row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ color: '#94A3B8', fontSize: 12 }}>{bus.model}</Text>
                {eta != null && (
                  <>
                    <Text style={{ color: '#475569', fontSize: 12 }}>·</Text>
                    <Text style={{ color: '#00D4AA', fontSize: 12, fontWeight: '600' }}>{eta} min</Text>
                  </>
                )}
              </View>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={18} color="#475569" />
          </View>

          {/* Occupancy progress bar */}
          <ProgressBar progress={occupancyRatio} height={4} color="#00D4AA" />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
