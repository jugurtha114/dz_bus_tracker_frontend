import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { StatCard } from '../../src/components/ui/StatCard';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { useAdminStore } from '../../src/stores/admin.store';
import { DriverService } from '../../src/services/driver.service';
import { BusService } from '../../src/services/bus.service';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { stats, setStats, pendingDrivers, setPendingDrivers, pendingBuses, setPendingBuses } = useAdminStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    await Promise.allSettled([
      DriverService.getPending(1, 5).then((r) => setPendingDrivers(r.results ?? [])),
      BusService.getPending(1, 5).then((r) => setPendingBuses(r.results ?? [])),
      Promise.allSettled([
        apiClient.get(ENDPOINTS.BUSES.ACTIVE),
        apiClient.get(ENDPOINTS.DRIVERS.LIST, { params: { status: 'approved', page_size: 1 } }),
        apiClient.get(ENDPOINTS.TRACKING.TRIPS, { params: { is_completed: false, page_size: 1 } }),
        apiClient.get(ENDPOINTS.TRACKING.ANOMALIES, { params: { page_size: 1 } }),
      ]).then(([activeBuses, drivers, activeTrips, anomalies]) => {
        const busData = activeBuses.status === 'fulfilled' ? activeBuses.value.data : null;
        setStats({
          total_buses: 0,
          active_buses: busData?.count ?? (Array.isArray(busData?.buses) ? busData.buses.length : 0),
          total_drivers: drivers.status === 'fulfilled' ? (drivers.value.data?.count ?? 0) : 0,
          pending_drivers: 0,
          pending_buses: 0,
          active_trips: activeTrips.status === 'fulfilled' ? (activeTrips.value.data?.count ?? 0) : 0,
          total_passengers_today: 0,
          open_anomalies: anomalies.status === 'fulfilled' ? (anomalies.value.data?.count ?? 0) : 0,
        });
      }),
    ]);
  }, [setStats, setPendingDrivers, setPendingBuses]);

  useEffect(() => {
    setIsLoading(true);
    loadData().finally(() => setIsLoading(false));
  }, [loadData]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  }, [loadData]);

  const openDrawer = () => navigation.dispatch(DrawerActions.openDrawer());

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top']}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#06B6D4" />}
      >
        {/* Header */}
        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={openDrawer} className="min-w-[44px] min-h-[44px] items-center justify-center" accessibilityLabel="Menu" accessibilityRole="button">
            <MaterialCommunityIcons name="menu" size={24} color="#f1f5f3" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-text-secondary text-xs">Bienvenue,</Text>
            <Text className="text-text-primary font-black text-xl">Tableau de bord</Text>
          </View>
        </View>

        {/* Pending Approvals Alert */}
        {(pendingDrivers.length > 0 || pendingBuses.length > 0) && (
          <GlassCard className="p-4 gap-2 border border-amber-500/20">
            <View className="flex-row items-center gap-2">
              <MaterialCommunityIcons name="alert" size={18} color="#f59e0b" />
              <Text className="text-amber-400 font-semibold">En attente d'approbation</Text>
            </View>
            <View className="flex-row gap-4">
              {pendingDrivers.length > 0 && (
                <TouchableOpacity
                  onPress={() => router.push('/(admin)/driver-approval' as never)}
                  accessibilityLabel={`${pendingDrivers.length} chauffeur${pendingDrivers.length > 1 ? 's' : ''} en attente`}
                  accessibilityRole="button"
                  className="flex-row items-center gap-1 min-h-[44px] pr-2"
                >
                  <Text className="text-text-primary font-bold">{pendingDrivers.length}</Text>
                  <Text className="text-text-secondary text-sm">chauffeur{pendingDrivers.length > 1 ? 's' : ''}</Text>
                </TouchableOpacity>
              )}
              {pendingBuses.length > 0 && (
                <TouchableOpacity
                  onPress={() => router.push('/(admin)/bus-approval' as never)}
                  accessibilityLabel={`${pendingBuses.length} bus en attente`}
                  accessibilityRole="button"
                  className="flex-row items-center gap-1 min-h-[44px] pr-2"
                >
                  <Text className="text-text-primary font-bold">{pendingBuses.length}</Text>
                  <Text className="text-text-secondary text-sm">bus</Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        )}

        {/* Stats Grid */}
        <SectionHeader title="Vue d'ensemble" />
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
              <StatCard icon="bus" label="Bus actifs" value={stats?.active_buses ?? 0} />
              <StatCard icon="account-tie" label="Chauffeurs" value={stats?.total_drivers ?? 0} />
            </View>
            <View className="flex-row gap-3">
              <StatCard icon="bus-clock" label="Trajets actifs" value={stats?.active_trips ?? 0} iconColor="#3b82f6" />
              <StatCard icon="alert" label="Anomalies" value={stats?.open_anomalies ?? 0} iconColor="#ef4444" />
            </View>
          </>
        )}

        {/* Quick Links */}
        <SectionHeader title="Actions rapides" />
        <View className="flex-row flex-wrap gap-3">
          {[
            { icon: 'map-clock', label: 'Suivi temps réel', route: '/(admin)/realtime-tracking', color: '#06B6D4' },
            { icon: 'chart-bar', label: 'Analytiques', route: '/(admin)/analytics', color: '#3b82f6' },
            { icon: 'alert-circle', label: 'Anomalies', route: '/(admin)/anomaly-management', color: '#ef4444' },
            { icon: 'trophy', label: 'Gamification', route: '/(admin)/gamification-management', color: '#f59e0b' },
          ].map((item) => (
            <TouchableOpacity key={item.route} onPress={() => router.push(item.route as never)} style={{ width: '47%' }}>
              <GlassCard className="p-4 gap-2 items-center">
                <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: `${item.color}15` }}>
                  <MaterialCommunityIcons name={item.icon as never} size={20} color={item.color} />
                </View>
                <Text className="text-text-secondary text-xs text-center">{item.label}</Text>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
