import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { StatCard } from '../../src/components/ui/StatCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { GlassCard } from '../../src/components/ui/GlassCard';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

export default function TripStatisticsScreen() {
  const [stats, setStats] = useState<Record<string, unknown>>({});
  useEffect(() => { apiClient.get(ENDPOINTS.ANALYTICS.TRIPS).then((r) => setStats(r.data ?? {})).catch(() => {}); }, []);

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top']}>
      <AppBar title="Statistiques trajets" showBack variant="glass" />
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ gap: 16, paddingTop: 16, paddingBottom: 40 }}>
        <SectionHeader title="Aujourd'hui" />
        <View className="flex-row gap-3">
          <StatCard icon="bus-clock" label="Trajets actifs" value={(stats.active_trips as number) ?? 0} />
          <StatCard icon="check-circle" label="Trajets terminés" value={(stats.completed_today as number) ?? 0} />
        </View>
        <SectionHeader title="Total" />
        <View className="flex-row gap-3">
          <StatCard icon="counter" label="Total trajets" value={(stats.total_trips as number) ?? 0} />
          <StatCard icon="account-group" label="Passagers" value={(stats.total_passengers as number) ?? 0} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
