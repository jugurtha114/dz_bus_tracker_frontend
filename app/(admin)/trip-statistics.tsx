import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { EmptyState } from '../../src/components/ui/EmptyState';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

const C = {
  bg: '#030D1A',
  card: 'rgba(13,31,53,0.80)',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  success: '#10B981',
  warn: '#F59E0B',
};

interface TripStats {
  active_trips: number;
  completed_trips: number;
  total_trips: number;
  total_passengers: number;
}

interface Trip {
  id: string;
  bus_plate?: string;
  driver_name?: string;
  line_code?: string;
  start_time?: string;
  is_completed?: boolean;
  passenger_count?: number;
}

const DEFAULT_STATS: TripStats = { active_trips: 0, completed_trips: 0, total_trips: 0, total_passengers: 0 };

function StatCard({ icon, label, value, color = C.primary }: { icon: string; label: string; value: number; color?: string }) {
  return (
    <GlassCard style={{ flex: 1, padding: 16, gap: 8 }}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: `${color}18`, borderWidth: 1, borderColor: `${color}30`, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon as never} size={20} color={color} />
      </View>
      <Text style={{ color: C.text, fontWeight: '800', fontSize: 24 }}>{value}</Text>
      <Text style={{ color: C.muted, fontSize: 12, fontWeight: '500' }}>{label}</Text>
    </GlassCard>
  );
}

export default function TripStatisticsScreen() {
  const [stats, setStats] = useState<TripStats>(DEFAULT_STATS);
  const [recentTrips, setRecentTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [activeRes, completedRes, ridershipRes, recentRes] = await Promise.allSettled([
        apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?is_completed=false&page_size=1`),
        apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?is_completed=true&page_size=1`),
        apiClient.get(`${ENDPOINTS.ANALYTICS.DASHBOARD}?date_from=${today}&date_to=${today}`),
        apiClient.get(ENDPOINTS.TRACKING.TRIPS, { params: { page_size: 10, ordering: '-start_time', expand_bus: true, expand_line: true, expand_driver: true } }),
      ]);

      const activeCount = activeRes.status === 'fulfilled' ? (activeRes.value.data?.count ?? 0) : 0;
      const completedCount = completedRes.status === 'fulfilled' ? (completedRes.value.data?.count ?? 0) : 0;

      const todayEntry = ridershipRes.status === 'fulfilled'
        ? (ridershipRes.value.data?.daily ?? []).find((d: { trip_date: string }) => d.trip_date === today)
        : null;

      setStats({
        active_trips: activeCount,
        completed_trips: completedCount,
        total_trips: activeCount + completedCount,
        total_passengers: todayEntry?.total_passengers ?? 0,
      });

      if (recentRes.status === 'fulfilled') {
        const raw: any[] = recentRes.value.data?.results ?? recentRes.value.data ?? [];
        setRecentTrips(raw.map((t: any) => ({
          id: t.id,
          bus_plate: t.bus_plate ?? t.bus_details?.license_plate ?? (typeof t.bus === 'object' ? t.bus?.license_plate : null) ?? '-',
          driver_name: t.driver_name ?? t.driver_details?.full_name ?? (t.driver_details ? `${t.driver_details.first_name ?? ''} ${t.driver_details.last_name ?? ''}`.trim() || null : null) ?? '-',
          line_code: t.line_code ?? t.line_details?.code ?? (typeof t.line === 'object' ? t.line?.code : null) ?? '-',
          start_time: t.start_time ?? t.started_at,
          is_completed: t.is_completed,
          passenger_count: t.passenger_count ?? t.max_passengers ?? 0,
        })));
      }
    } catch {
      /* keep defaults */
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    load().finally(() => setIsLoading(false));
  }, [load]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '-';
    try {
      return new Date(iso).toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return iso;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Statistiques trajets" showBack variant="glass" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
      >
        {isLoading ? (
          <>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {[1, 2].map((i) => (
                <View key={i} style={{ flex: 1, backgroundColor: C.card, borderRadius: 14, padding: 16, gap: 8 }}>
                  <SkeletonLoader width={40} height={40} borderRadius={12} />
                  <SkeletonLoader height={24} width="50%" />
                  <SkeletonLoader height={12} width="70%" />
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            {/* Stats row 1 */}
            <Text style={{ color: C.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 }}>Temps réel</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <StatCard icon="bus-clock" label="Trajets actifs" value={stats.active_trips} color={C.primary} />
              <StatCard icon="check-circle" label="Terminés" value={stats.completed_trips} color={C.success} />
            </View>

            {/* Stats row 2 */}
            <Text style={{ color: C.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 }}>Aujourd'hui</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <StatCard icon="counter" label="Total trajets" value={stats.total_trips} color={C.warn} />
              <StatCard icon="account-group" label="Passagers" value={stats.total_passengers} color="#8B5CF6" />
            </View>

            {/* Recent trips */}
            <Text style={{ color: C.muted, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 }}>Trajets récents</Text>

            {recentTrips.length === 0 ? (
              <EmptyState icon="bus-clock" title="Aucun trajet" message="Les trajets apparaissent ici en temps réel." />
            ) : (
              recentTrips.map((trip) => (
                <GlassCard key={trip.id} style={{ padding: 14 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: trip.is_completed ? 'rgba(16,185,129,0.12)' : 'rgba(6,182,212,0.12)', borderWidth: 1, borderColor: trip.is_completed ? 'rgba(16,185,129,0.30)' : C.border, alignItems: 'center', justifyContent: 'center' }}>
                      <MaterialCommunityIcons name={trip.is_completed ? 'check-circle' : 'bus-clock'} size={20} color={trip.is_completed ? C.success : C.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.text, fontWeight: '700', fontSize: 14 }}>
                        Bus {trip.bus_plate} · Ligne {trip.line_code}
                      </Text>
                      <Text style={{ color: C.muted, fontSize: 12, marginTop: 1 }}>
                        {trip.driver_name} · Départ: {formatTime(trip.start_time)}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <View style={{ backgroundColor: trip.is_completed ? 'rgba(16,185,129,0.12)' : 'rgba(6,182,212,0.12)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
                        <Text style={{ color: trip.is_completed ? C.success : C.primary, fontSize: 11, fontWeight: '700' }}>
                          {trip.is_completed ? 'Terminé' : 'En cours'}
                        </Text>
                      </View>
                      <Text style={{ color: C.muted, fontSize: 11 }}>{trip.passenger_count} pass.</Text>
                    </View>
                  </View>
                </GlassCard>
              ))
            )}

            {/* Refresh button */}
            <TouchableOpacity
              onPress={handleRefresh}
              style={{ height: 44, borderRadius: 12, backgroundColor: 'rgba(6,182,212,0.08)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}
            >
              <MaterialCommunityIcons name="refresh" size={18} color={C.primary} />
              <Text style={{ color: C.primary, fontWeight: '600', fontSize: 14 }}>Actualiser</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
