import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../../src/components/ui/ScreenContainer';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { OccupancyBadge } from '../../../src/components/ui/OccupancyBadge';
import { StatusBadge } from '../../../src/components/ui/StatusBadge';
import { PrimaryButton } from '../../../src/components/ui/PrimaryButton';
import { InfoRow } from '../../../src/components/ui/InfoRow';
import { SkeletonLoader } from '../../../src/components/ui/SkeletonLoader';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BusService } from '../../../src/services/bus.service';
import { useBusesStore } from '../../../src/stores/buses.store';
import type { Bus } from '../../../src/types/bus.types';

function LiveOccupancyBar({ ratio, color }: { ratio: number; color: string }) {
  const width = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(width, {
      toValue: Math.min(ratio, 1),
      useNativeDriver: false,
      tension: 50,
      friction: 8,
    }).start();
  }, [ratio, width]);

  return (
    <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 3, overflow: 'hidden' }}>
      <Animated.View
        style={{
          height: '100%',
          width: width.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          backgroundColor: color,
          borderRadius: 3,
        }}
      />
    </View>
  );
}

export default function BusDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [bus, setBus] = useState<Bus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Also subscribe to live bus from store (for real-time updates if on WS)
  const liveBus = useBusesStore((s) => s.getBus(id));
  const displayBus = liveBus ?? bus;

  const load = React.useCallback((refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    BusService.getById(id).then(setBus).catch(() => {}).finally(() => { setIsLoading(false); setIsRefreshing(false); });
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const C = {
    bg: '#030D1A',
    primary: '#06B6D4',
    text: '#F0F8FF',
    muted: '#64748b',
    border: 'rgba(6,182,212,0.18)',
  };

  if (isLoading) return (
    <ScreenContainer>
      <AppBar title="Bus" showBack variant="glass" />
      <View style={{ padding: 16, gap: 12 }}>
        <SkeletonLoader height={130} borderRadius={16} />
        <SkeletonLoader height={220} borderRadius={16} />
        <SkeletonLoader height={52} borderRadius={14} />
      </View>
    </ScreenContainer>
  );

  if (!displayBus) return (
    <ScreenContainer>
      <AppBar title="Bus" showBack variant="glass" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <MaterialCommunityIcons name="bus-alert" size={48} color={C.muted} />
        <Text style={{ color: C.muted, fontSize: 15 }}>Bus introuvable</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityLabel="Retour"
          accessibilityRole="button"
          style={{ paddingHorizontal: 20, minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={{ color: C.primary }}>Retour</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );

  const occupancyRatio = displayBus.capacity > 0 ? (displayBus.passenger_count ?? 0) / displayBus.capacity : 0;
  const occColor = occupancyRatio >= 0.8 ? '#EF4444' : occupancyRatio >= 0.5 ? '#F59E0B' : C.primary;
  const isActive = displayBus.status === 'active';
  const hasLocation = displayBus.latitude != null;

  return (
    <ScreenContainer scrollable onRefresh={() => load(true)} refreshing={isRefreshing}>
      <AppBar title={displayBus.license_plate} showBack variant="glass" />
      <View style={{ padding: 16, gap: 14 }}>

        {/* Hero card */}
        <GlassCard variant="primary" style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            {/* Bus icon with occupancy ring */}
            <View style={{ position: 'relative', width: 64, height: 64 }}>
              <View style={{
                width: 64, height: 64, borderRadius: 18,
                backgroundColor: `${occColor}15`,
                borderWidth: 2, borderColor: `${occColor}50`,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <MaterialCommunityIcons name="bus" size={30} color={occColor} />
              </View>
              {isActive && (
                <View style={{
                  position: 'absolute', bottom: -2, right: -2,
                  width: 16, height: 16, borderRadius: 8,
                  backgroundColor: '#22C55E',
                  borderWidth: 2, borderColor: C.bg,
                }} />
              )}
            </View>

            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ color: C.primary, fontSize: 22, fontWeight: '900', letterSpacing: 2 }}>
                {displayBus.license_plate}
              </Text>
              <Text style={{ color: C.muted, fontSize: 13 }}>{displayBus.model}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <OccupancyBadge level={displayBus.occupancy_level} count={displayBus.passenger_count} capacity={displayBus.capacity} />
                <StatusBadge status={displayBus.status as 'active' | 'inactive' | 'maintenance'} />
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Live stats row */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <GlassCard style={{ flex: 1, padding: 14, alignItems: 'center', gap: 4 }}>
            <Text style={{ color: C.primary, fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] }}>
              {displayBus.passenger_count ?? 0}
            </Text>
            <Text style={{ color: C.muted, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.7 }}>Passagers</Text>
          </GlassCard>
          <GlassCard style={{ flex: 1, padding: 14, alignItems: 'center', gap: 4 }}>
            <Text style={{ color: C.text, fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] }}>
              {displayBus.capacity}
            </Text>
            <Text style={{ color: C.muted, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.7 }}>Capacité</Text>
          </GlassCard>
          {displayBus.speed != null && (
            <GlassCard style={{ flex: 1, padding: 14, alignItems: 'center', gap: 4 }}>
              <Text style={{ color: '#F59E0B', fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] }}>
                {Math.round(displayBus.speed)}
              </Text>
              <Text style={{ color: C.muted, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.7 }}>km/h</Text>
            </GlassCard>
          )}
        </View>

        {/* Occupancy bar */}
        <GlassCard style={{ padding: 16, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 }}>Taux d'occupation</Text>
            <Text style={{ color: occColor, fontWeight: '800', fontSize: 14 }}>{Math.round(occupancyRatio * 100)}%</Text>
          </View>
          <LiveOccupancyBar ratio={occupancyRatio} color={occColor} />
          <Text style={{ color: '#334155', fontSize: 11 }}>
            {displayBus.passenger_count ?? 0} passager{(displayBus.passenger_count ?? 0) !== 1 ? 's' : ''} sur {displayBus.capacity} places
          </Text>
        </GlassCard>

        {/* Info rows */}
        <GlassCard style={{ paddingVertical: 4, paddingHorizontal: 4 }}>
          <InfoRow icon="bus-side" label="Modèle" value={displayBus.model} />
          {hasLocation && (
            <InfoRow
              icon="map-marker"
              label="Position"
              value={`${(displayBus.latitude ?? 0).toFixed(4)}, ${(displayBus.longitude ?? 0).toFixed(4)}`}
            />
          )}
        </GlassCard>

        {/* Track button */}
        {isActive && hasLocation && (
          <PrimaryButton
            label="Suivre ce bus en temps réel"
            onPress={() => router.push(`/(passenger)/bus/tracking/${displayBus.id}` as never)}
            icon="map-marker-path"
          />
        )}
      </View>
    </ScreenContainer>
  );
}
