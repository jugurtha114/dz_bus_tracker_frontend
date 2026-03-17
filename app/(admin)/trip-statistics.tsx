import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { StatCard } from '../../src/components/ui/StatCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { GlassCard } from '../../src/components/ui/GlassCard';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

interface TripStats {
  active_trips: number;
  completed_trips: number;
  total_trips: number;
  total_passengers: number;
}

const DEFAULT: TripStats = { active_trips: 0, completed_trips: 0, total_trips: 0, total_passengers: 0 };

export default function TripStatisticsScreen() {
  const [stats, setStats] = useState<TripStats>(DEFAULT);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const today = new Date().toISOString().split('T')[0];
        const [active, completed, ridership] = await Promise.allSettled([
          apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?is_completed=false&page_size=1`),
          apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?is_completed=true&page_size=1`),
          apiClient.get(`${ENDPOINTS.ANALYTICS.DASHBOARD}?date_from=${today}&date_to=${today}`),
        ]);
        const activeCount = active.status === 'fulfilled' ? (active.value.data?.count ?? 0) : 0;
        const completedCount = completed.status === 'fulfilled' ? (completed.value.data?.count ?? 0) : 0;
        const todayEntry = ridership.status === 'fulfilled'
          ? (ridership.value.data?.daily ?? []).find((d: { trip_date: string }) => d.trip_date === today)
          : null;
        setStats({
          active_trips: activeCount,
          completed_trips: completedCount,
          total_trips: activeCount + completedCount,
          total_passengers: todayEntry?.total_passengers ?? 0,
        });
      } catch {
        // keep defaults
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top']}>
      <AppBar title="Statistiques trajets" showBack variant="glass" />
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ gap: 16, paddingTop: 16, paddingBottom: 40 }}>
        <SectionHeader title="En cours" />
        <View className="flex-row gap-3">
          <StatCard icon="bus-clock" label="Trajets actifs" value={stats.active_trips} />
          <StatCard icon="check-circle" label="Trajets terminés" value={stats.completed_trips} />
        </View>
        <SectionHeader title="Total" />
        <View className="flex-row gap-3">
          <StatCard icon="counter" label="Total trajets" value={stats.total_trips} />
          <StatCard icon="account-group" label="Passagers auj." value={stats.total_passengers} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
