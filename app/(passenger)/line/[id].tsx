import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { BusCard } from '../../../src/components/cards/BusCard';
import { SkeletonLoader } from '../../../src/components/ui/SkeletonLoader';
import { LineService } from '../../../src/services/line.service';
import type { LineDetail } from '../../../src/types/line.types';
import type { Bus } from '../../../src/types/bus.types';

const C = {
  bg: '#030D1A',
  text: '#F0F8FF',
  muted: '#64748b',
  primary: '#06B6D4',
  border: 'rgba(255,255,255,0.07)',
};

export default function LineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [line, setLine] = useState<LineDetail | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback((refreshing = false) => {
    if (!refreshing) setIsLoading(true);
    Promise.allSettled([
      LineService.getById(id).then(setLine),
      LineService.getActiveBuses(id).then(setBuses),
    ]).finally(() => { setIsLoading(false); setIsRefreshing(false); });
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <AppBar title="Ligne" showBack variant="glass" />
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonLoader height={120} borderRadius={16} />
          <SkeletonLoader height={80} borderRadius={14} />
          <SkeletonLoader height={180} borderRadius={14} />
        </View>
      </SafeAreaView>
    );
  }

  if (!line) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Ligne" showBack variant="glass" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.muted }}>Ligne introuvable</Text>
      </View>
    </SafeAreaView>
  );

  const lineColor = line.color || C.primary;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title={`Ligne ${line.code}`} showBack variant="glass" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => { setIsRefreshing(true); load(true); }} tintColor="#06B6D4" />}
      >
        {/* Hero card */}
        <GlassCard style={{ overflow: 'hidden' }}>
          {/* Colored accent top border */}
          <View style={{ height: 3, backgroundColor: lineColor }} />
          <View style={{ padding: 18, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{
                width: 60, height: 60, borderRadius: 16,
                backgroundColor: `${lineColor}18`,
                borderWidth: 2.5, borderColor: lineColor,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ color: lineColor, fontSize: 20, fontWeight: '900', letterSpacing: 0.5 }}>
                  {line.code}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: C.text, fontWeight: '800', fontSize: 18 }}>{line.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{
                    flexDirection: 'row', alignItems: 'center', gap: 4,
                    backgroundColor: buses.length > 0 ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
                    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
                    borderWidth: 1,
                    borderColor: buses.length > 0 ? 'rgba(16,185,129,0.25)' : 'rgba(100,116,139,0.2)',
                  }}>
                    <View style={{
                      width: 6, height: 6, borderRadius: 3,
                      backgroundColor: buses.length > 0 ? '#10B981' : '#475569',
                    }} />
                    <Text style={{ color: buses.length > 0 ? '#10B981' : C.muted, fontSize: 11, fontWeight: '700' }}>
                      {buses.length} bus actifs
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Stats row */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{
                flex: 1, backgroundColor: 'rgba(255,255,255,0.04)',
                borderRadius: 10, padding: 10, alignItems: 'center', gap: 3,
                borderWidth: 1, borderColor: C.border,
              }}>
                <Text style={{ color: C.text, fontWeight: '800', fontSize: 18, fontVariant: ['tabular-nums'] }}>
                  {line.stops_count}
                </Text>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                  Arrêts
                </Text>
              </View>
              {line.frequency_minutes && (
                <View style={{
                  flex: 1, backgroundColor: 'rgba(255,255,255,0.04)',
                  borderRadius: 10, padding: 10, alignItems: 'center', gap: 3,
                  borderWidth: 1, borderColor: C.border,
                }}>
                  <Text style={{ color: lineColor, fontWeight: '800', fontSize: 18, fontVariant: ['tabular-nums'] }}>
                    {line.frequency_minutes}
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                    min entre bus
                  </Text>
                </View>
              )}
              {(line.operating_hours_start || line.operating_hours_end) && (
                <View style={{
                  flex: 1.5, backgroundColor: 'rgba(255,255,255,0.04)',
                  borderRadius: 10, padding: 10, alignItems: 'center', gap: 3,
                  borderWidth: 1, borderColor: C.border,
                }}>
                  <Text style={{ color: C.text, fontWeight: '800', fontSize: 14, fontVariant: ['tabular-nums'] }}>
                    {line.operating_hours_start?.slice(0, 5) ?? '–'} – {line.operating_hours_end?.slice(0, 5) ?? '–'}
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                    Horaires
                  </Text>
                </View>
              )}
            </View>
          </View>
        </GlassCard>

        {/* Active buses */}
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Bus actifs
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
          </View>
          {buses.length > 0 ? buses.map((b) => (
            <BusCard
              key={b.id}
              bus={b}
              lineCode={line.code}
              onPress={() => router.push(`/(passenger)/bus/${b.id}` as never)}
            />
          )) : (
            <GlassCard style={{ padding: 18, alignItems: 'center', gap: 8 }}>
              <MaterialCommunityIcons name="bus-clock" size={28} color="#334155" />
              <Text style={{ color: C.muted, fontSize: 13, textAlign: 'center' }}>
                Aucun bus en service sur cette ligne pour le moment
              </Text>
            </GlassCard>
          )}
        </View>

        {/* Stops route */}
        {line.stops_details && line.stops_details.length > 0 && (
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Itinéraire
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
            </View>

            <GlassCard style={{ padding: 16, gap: 0 }}>
              {line.stops_details.map((stop, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === line.stops_details.length - 1;
                return (
                  <TouchableOpacity
                    key={stop.id}
                    onPress={() => router.push(`/(passenger)/stop/${stop.id}` as never)}
                    style={{ flexDirection: 'row', alignItems: 'stretch', minHeight: 48 }}
                    accessibilityLabel={`Arrêt ${stop.name}`}
                    accessibilityRole="button"
                  >
                    {/* Route line + dot */}
                    <View style={{ width: 24, alignItems: 'center' }}>
                      {/* Top segment */}
                      {!isFirst && (
                        <View style={{ width: 2, flex: 1, backgroundColor: `${lineColor}40`, marginBottom: 0 }} />
                      )}
                      <View style={{ height: 0, flex: isFirst ? 1 : 0 }} />
                      <View style={{
                        width: isFirst || isLast ? 14 : 10,
                        height: isFirst || isLast ? 14 : 10,
                        borderRadius: isFirst || isLast ? 7 : 5,
                        backgroundColor: isFirst || isLast ? lineColor : `${lineColor}50`,
                        borderWidth: 2, borderColor: lineColor,
                        zIndex: 1,
                      }} />
                      {/* Bottom segment */}
                      {!isLast && (
                        <View style={{ width: 2, flex: 1, backgroundColor: `${lineColor}40`, marginTop: 0 }} />
                      )}
                    </View>

                    {/* Stop info */}
                    <View style={{
                      flex: 1, paddingLeft: 10, paddingVertical: 8,
                      justifyContent: 'center',
                      borderBottomWidth: isLast ? 0 : 1,
                      borderBottomColor: C.border,
                    }}>
                      <Text style={{
                        color: isFirst || isLast ? C.text : '#94A3B8',
                        fontWeight: isFirst || isLast ? '700' : '500',
                        fontSize: 13,
                      }}>
                        {stop.name}
                      </Text>
                      {stop.code && (
                        <Text style={{ color: '#334155', fontSize: 10 }}>{stop.code}</Text>
                      )}
                    </View>

                    {/* Waiting count badge */}
                    {(stop.waiting_count ?? 0) > 0 && (
                      <View style={{
                        alignSelf: 'center',
                        backgroundColor: 'rgba(6,182,212,0.1)',
                        borderRadius: 8, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                        paddingHorizontal: 7, paddingVertical: 3, marginLeft: 8,
                        flexDirection: 'row', alignItems: 'center', gap: 3,
                      }}>
                        <MaterialCommunityIcons name="account-group" size={10} color={C.primary} />
                        <Text style={{ color: C.primary, fontSize: 10, fontWeight: '700' }}>
                          {stop.waiting_count}
                        </Text>
                      </View>
                    )}

                    <MaterialCommunityIcons name="chevron-right" size={14} color="#334155" style={{ alignSelf: 'center', marginLeft: 4 }} />
                  </TouchableOpacity>
                );
              })}
            </GlassCard>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
