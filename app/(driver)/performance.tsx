import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { StatCard } from '../../src/components/ui/StatCard';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import { DriverService } from '../../src/services/driver.service';
import type { DriverPerformance } from '../../src/types/driver.types';

export default function DriverPerformanceScreen() {
  const [perf, setPerf] = useState<DriverPerformance | null>(null);
  useEffect(() => {
    async function load() {
      const [profileRes, perfRes, tripsRes] = await Promise.allSettled([
        DriverService.getMyProfile(),
        apiClient.get(ENDPOINTS.DRIVERS.PERFORMANCE),
        apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?page_size=1`),
      ]);
      const driver = profileRes.status === 'fulfilled' ? profileRes.value : null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const perfRaw: any = perfRes.status === 'fulfilled'
        ? (Array.isArray(perfRes.value.data) ? perfRes.value.data[0] : (perfRes.value.data?.results?.[0] ?? perfRes.value.data))
        : null;
      const totalTrips = tripsRes.status === 'fulfilled' ? (tripsRes.value.data?.count ?? 0) : 0;
      setPerf({
        total_trips: totalTrips,
        total_distance: 0,
        average_rating: driver ? parseFloat(String(driver.rating ?? 0)) : 0,
        on_time_percentage: perfRaw?.on_time_percentage ?? 0,
        total_passengers: 0,
        this_month_trips: 0,
        this_month_earnings: 0,
      });
    }
    load();
  }, []);

  return (
    <ScreenContainer scrollable>
      <AppBar title="Performances" variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <View className="flex-row gap-3">
          <StatCard icon="bus-clock" label="Trajets totaux" value={perf?.total_trips ?? 0} />
          <StatCard icon="star" label="Note moyenne" value={perf ? parseFloat(String(perf.average_rating ?? 0)).toFixed(1) : '–'} iconColor="#f59e0b" />
        </View>
        <View className="flex-row gap-3">
          <StatCard icon="account-group" label="Passagers totaux" value={perf?.total_passengers ?? 0} />
          <StatCard icon="map-marker-distance" label="Km totaux" value={perf ? Math.round(parseFloat(String(perf.total_distance ?? 0))) : 0} />
        </View>
        {perf && (
          <GlassCard className="p-4 gap-3">
            <Text className="text-text-secondary text-xs uppercase tracking-wider font-bold">Ponctualité</Text>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-text-primary text-sm">À l'heure</Text>
                <Text className="text-primary font-bold">{perf.on_time_percentage}%</Text>
              </View>
              <ProgressBar progress={perf.on_time_percentage / 100} />
            </View>
          </GlassCard>
        )}
      </View>
    </ScreenContainer>
  );
}
