import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { StatCard } from '../../src/components/ui/StatCard';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

export default function AnalyticsScreen() {
  const [data, setData] = useState<Record<string, unknown>>({});
  useEffect(() => { apiClient.get(ENDPOINTS.ANALYTICS.DASHBOARD).then((r) => setData(r.data ?? {})).catch(() => {}); }, []);

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top']}>
      <AppBar title="Analytiques" showBack variant="glass" />
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ gap: 16, paddingTop: 16, paddingBottom: 40 }}>
        <SectionHeader title="Aujourd'hui" />
        <View className="flex-row gap-3">
          <StatCard icon="bus-clock" label="Trajets" value={(data.active_trips as number) ?? 0} />
          <StatCard icon="account-group" label="Passagers" value={(data.total_passengers_today as number) ?? 0} />
        </View>
        <View className="flex-row gap-3">
          <StatCard icon="bus" label="Bus actifs" value={(data.active_buses as number) ?? 0} />
          <StatCard icon="alert" label="Anomalies" value={(data.open_anomalies as number) ?? 0} iconColor="#ef4444" />
        </View>

        <SectionHeader title="Global" />
        <View className="flex-row gap-3">
          <StatCard icon="bus-multiple" label="Total bus" value={(data.total_buses as number) ?? 0} />
          <StatCard icon="account-tie" label="Chauffeurs" value={(data.total_drivers as number) ?? 0} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
