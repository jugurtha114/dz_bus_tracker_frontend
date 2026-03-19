import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { StatCard } from '../../src/components/ui/StatCard';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

interface Stats {
  active_trips: number;
  total_passengers_today: number;
  active_buses: number;
  open_anomalies: number;
  total_buses: number;
  total_drivers: number;
}

const DEFAULT_STATS: Stats = {
  active_trips: 0,
  total_passengers_today: 0,
  active_buses: 0,
  open_anomalies: 0,
  total_buses: 0,
  total_drivers: 0,
};

export default function AnalyticsScreen() {
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadStats = useCallback(async (refreshing = false) => {
    if (!refreshing) setIsLoading(true);
    try {
      const [activeTrips, activeBuses, buses, drivers, anomalies, ridership] = await Promise.allSettled([
        apiClient.get(ENDPOINTS.TRACKING.TRIPS, { params: { is_completed: false, page_size: 1 } }),
        apiClient.get(ENDPOINTS.BUSES.ACTIVE),
        apiClient.get(ENDPOINTS.BUSES.LIST, { params: { page_size: 1 } }),
        apiClient.get(ENDPOINTS.DRIVERS.LIST, { params: { status: 'approved', page_size: 1 } }),
        apiClient.get(ENDPOINTS.TRACKING.ANOMALIES, { params: { resolved: false, page_size: 1 } }),
        apiClient.get(ENDPOINTS.ANALYTICS.DASHBOARD),
      ]);

      // Sum today's passengers from ridership daily data
      const today = new Date().toISOString().split('T')[0];
      let passengersToday = 0;
      if (ridership.status === 'fulfilled') {
        const daily: Array<{ trip_date: string; total_passengers: number }> = ridership.value.data?.daily ?? [];
        const todayEntry = daily.find((d) => d.trip_date === today);
        passengersToday = todayEntry?.total_passengers ?? 0;
      }

      // Active buses count from tracking endpoint
      const activeBusData = activeBuses.status === 'fulfilled' ? activeBuses.value.data : null;
      const activeBusCount = activeBusData?.count ?? (Array.isArray(activeBusData?.buses) ? activeBusData.buses.length : 0);

      setStats({
        active_trips: activeTrips.status === 'fulfilled' ? (activeTrips.value.data?.count ?? 0) : 0,
        total_passengers_today: passengersToday,
        active_buses: activeBusCount,
        open_anomalies: anomalies.status === 'fulfilled' ? (anomalies.value.data?.count ?? 0) : 0,
        total_buses: buses.status === 'fulfilled' ? (buses.value.data?.count ?? 0) : 0,
        total_drivers: drivers.status === 'fulfilled' ? (drivers.value.data?.count ?? 0) : 0,
      });
    } catch {
      // keep defaults
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top']}>
      <AppBar title="Analytiques" showBack variant="glass" />
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ gap: 16, paddingTop: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => { setIsRefreshing(true); loadStats(true); }} tintColor="#06B6D4" />}
      >
        <SectionHeader title="Aujourd'hui" />
        {isLoading ? (
          <>
            <View className="flex-row gap-3">
              <View className="flex-1"><SkeletonLoader height={80} borderRadius={12} /></View>
              <View className="flex-1"><SkeletonLoader height={80} borderRadius={12} /></View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1"><SkeletonLoader height={80} borderRadius={12} /></View>
              <View className="flex-1"><SkeletonLoader height={80} borderRadius={12} /></View>
            </View>
          </>
        ) : (
          <>
            <View className="flex-row gap-3">
              <StatCard icon="bus-clock" label="Trajets actifs" value={stats.active_trips} />
              <StatCard icon="account-group" label="Passagers" value={stats.total_passengers_today} />
            </View>
            <View className="flex-row gap-3">
              <StatCard icon="bus" label="Bus actifs" value={stats.active_buses} />
              <StatCard icon="alert" label="Anomalies" value={stats.open_anomalies} iconColor="#ef4444" />
            </View>
          </>
        )}

        <SectionHeader title="Global" />
        {isLoading ? (
          <View className="flex-row gap-3">
            <View className="flex-1"><SkeletonLoader height={80} borderRadius={12} /></View>
            <View className="flex-1"><SkeletonLoader height={80} borderRadius={12} /></View>
          </View>
        ) : (
          <View className="flex-row gap-3">
            <StatCard icon="bus-multiple" label="Total bus" value={stats.total_buses} />
            <StatCard icon="account-tie" label="Chauffeurs" value={stats.total_drivers} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
