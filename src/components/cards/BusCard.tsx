import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import { OccupancyBadge } from '@ui/OccupancyBadge';
import { ProgressBar } from '@ui/ProgressBar';
import type { Bus } from '@app-types/bus.types';

interface Props {
  bus: Bus;
  onPress?: () => void;
  eta?: number; // minutes
  lineCode?: string;
  approaching?: boolean | null; // null = unknown, true = approaching, false = moving away
}

function LiveDot() {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.6, duration: 900, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 900, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 0, useNativeDriver: true }),
        ]),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [scale, opacity]);

  return (
    <View style={{ width: 10, height: 10, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: 10, height: 10, borderRadius: 5,
          backgroundColor: '#06B6D4',
          transform: [{ scale }],
          opacity,
        }}
      />
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#06B6D4' }} />
    </View>
  );
}

export function BusCard({ bus, onPress, eta, lineCode, approaching }: Props) {
  const occupancyRatio = bus.capacity > 0 ? (bus.passenger_count ?? 0) / bus.capacity : 0;
  const isActive = bus.status === 'active';
  const speed = bus.speed;
  const hasLocation = bus.latitude != null && bus.longitude != null;

  const occColor = occupancyRatio >= 0.8 ? '#EF4444' : occupancyRatio >= 0.5 ? '#F59E0B' : '#06B6D4';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={{ minHeight: 44 }}>
      <GlassCard variant="card" style={{ overflow: 'hidden' }}>
        {/* Accent top bar */}
        <View style={{ height: 2, backgroundColor: occColor, opacity: 0.75 }} />

        <View style={{ padding: 12, gap: 8 }}>
          {/* Row 1: icon + info + speed */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {/* Bus icon with live ring */}
            <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 44, height: 44, borderRadius: 13,
                  backgroundColor: isActive ? 'rgba(6,182,212,0.12)' : 'rgba(100,116,139,0.12)',
                  borderWidth: 1,
                  borderColor: isActive ? 'rgba(6,182,212,0.28)' : 'rgba(100,116,139,0.25)',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <MaterialCommunityIcons
                  name={hasLocation ? 'bus' : 'bus-clock'}
                  size={22}
                  color={isActive ? '#06B6D4' : '#475569'}
                />
              </View>
            </View>

            {/* Info */}
            <View style={{ flex: 1, gap: 3 }}>
              {/* Plate + live dot */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text
                  style={{
                    color: '#06B6D4', fontSize: 14, fontWeight: '800',
                    letterSpacing: 1.2, fontVariant: ['tabular-nums'],
                  }}
                  numberOfLines={1}
                >
                  {bus.license_plate}
                </Text>
                {isActive && hasLocation && <LiveDot />}
              </View>

              {/* Model + optional line code + eta */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Text style={{ color: '#64748b', fontSize: 11 }} numberOfLines={1}>
                  {bus.model}
                </Text>
                {lineCode && (
                  <View style={{
                    backgroundColor: 'rgba(6,182,212,0.12)', borderRadius: 4,
                    borderWidth: 1, borderColor: 'rgba(6,182,212,0.25)',
                    paddingHorizontal: 5, paddingVertical: 1,
                  }}>
                    <Text style={{ color: '#06B6D4', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 }}>
                      L{lineCode}
                    </Text>
                  </View>
                )}
                {eta != null && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <MaterialCommunityIcons name="clock-fast" size={10} color="#10B981" />
                    <Text style={{ color: '#10B981', fontSize: 11, fontWeight: '700' }}>{eta} min</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Direction indicator */}
            {approaching != null && (
              <View style={{
                alignItems: 'center', justifyContent: 'center',
                gap: 1,
              }}>
                <MaterialCommunityIcons
                  name={approaching ? 'arrow-down-circle' : 'arrow-up-circle-outline'}
                  size={18}
                  color={approaching ? '#22C55E' : '#F59E0B'}
                />
                <Text style={{
                  color: approaching ? '#22C55E' : '#F59E0B',
                  fontSize: 7, fontWeight: '700', letterSpacing: 0.2,
                }}>
                  {approaching ? 'APPROCHE' : 'S\'ÉLOIGNE'}
                </Text>
              </View>
            )}

            {/* Speed badge (right side) */}
            {speed != null && speed > 2 && approaching == null && (
              <View style={{
                backgroundColor: 'rgba(6,182,212,0.08)', borderRadius: 8,
                borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                paddingHorizontal: 7, paddingVertical: 4, alignItems: 'center',
              }}>
                <Text style={{ color: '#06B6D4', fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                  {Math.round(speed)}
                </Text>
                <Text style={{ color: '#475569', fontSize: 8, fontWeight: '600' }}>km/h</Text>
              </View>
            )}

            <MaterialCommunityIcons name="chevron-right" size={16} color="#334155" />
          </View>

          {/* Row 2: occupancy summary + progress bar */}
          <View style={{ gap: 5 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <OccupancyBadge level={bus.occupancy_level} count={bus.passenger_count} capacity={bus.capacity} />
              <Text style={{ color: '#475569', fontSize: 10 }}>
                {bus.passenger_count ?? 0}/{bus.capacity}
              </Text>
            </View>
            <ProgressBar progress={occupancyRatio} height={3} color={occColor} />
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
