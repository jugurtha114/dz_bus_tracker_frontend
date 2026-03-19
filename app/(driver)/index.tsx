import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { StatCard } from '../../src/components/ui/StatCard';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { DrawerMenu, type DrawerItem } from '../../src/components/shared/DrawerMenu';
import { useAuthStore } from '../../src/stores/auth.store';
import { useTrackingStore } from '../../src/stores/tracking.store';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import { DriverService } from '../../src/services/driver.service';
import { TrackingService } from '../../src/services/tracking.service';
import type { Driver } from '../../src/types/driver.types';

export default function DriverDashboardScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = useCallback(() => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déconnecter', style: 'destructive', onPress: logout },
      ]
    );
  }, [logout]);
  const { activeTrip, setActiveTrip } = useTrackingStore();
  const [driver, setDriver] = useState<Driver | null>(null);
  const [totalTrips, setTotalTrips] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);

  const loadData = useCallback(async () => {
    await Promise.allSettled([
      DriverService.getMyProfile().then(setDriver),
      TrackingService.getActiveTrip().then((t) => t && setActiveTrip(t)),
      apiClient.get(ENDPOINTS.TRACKING.TRIPS, { params: { page_size: 1 } }).then(({ data }) => setTotalTrips(data?.count ?? 0)),
    ]);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  }, [loadData]);

  const fullName = user ? `${user.first_name} ${user.last_name}` : '';

  const drawerItems: DrawerItem[] = [
    {
      icon: 'bell-outline',
      label: 'Notifications',
      onPress: () => router.push('/(driver)/notifications' as never),
    },
    {
      icon: 'cog-outline',
      label: 'Paramètres',
      onPress: () => router.push('/(driver)/settings' as never),
    },
    {
      icon: 'star-outline',
      label: 'Évaluations',
      onPress: () => router.push('/(driver)/ratings' as never),
    },
    {
      icon: 'bus-side',
      label: 'Enregistrer un bus',
      onPress: () => router.push('/(driver)/bus-registration' as never),
    },
    {
      icon: 'logout',
      label: 'Déconnexion',
      onPress: handleLogout,
      danger: true,
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#06B6D4" />}
      >
        {/* Header */}
        <View className="flex-row items-center gap-3">
          {/* Hamburger menu button */}
          <TouchableOpacity
            onPress={() => setIsDrawerVisible(true)}
            hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
            accessibilityLabel="Ouvrir le menu"
            accessibilityRole="button"
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: 'rgba(6,182,212,0.15)',
              borderWidth: 1,
              borderColor: 'rgba(6,182,212,0.3)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MaterialCommunityIcons name="menu" size={20} color="#06B6D4" />
          </TouchableOpacity>

          <Avatar uri={user?.avatar} name={fullName} size="lg" />
          <View className="flex-1">
            <Text className="text-text-secondary text-sm">Bonjour,</Text>
            <Text className="text-text-primary font-black text-xl">{user?.first_name}</Text>
            {driver && <StatusBadge status={driver.status as 'approved' | 'pending'} />}
          </View>
          <TouchableOpacity onPress={() => router.push('/(driver)/notifications' as never)} className="min-w-[44px] min-h-[44px] items-center justify-center">
            <MaterialCommunityIcons name="bell-outline" size={24} color="#f1f5f3" />
          </TouchableOpacity>
        </View>

        {/* Active Trip */}
        {activeTrip ? (
          <GlassCard variant="primary" style={{ padding: 16, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#22C55E' }} />
                <Text style={{ color: '#22C55E', fontWeight: '700', fontSize: 13 }}>TRAJET EN COURS</Text>
              </View>
              <StatusBadge status="active" />
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: '#64748b', fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.7 }}>Bus</Text>
                <Text style={{ color: '#F0F8FF', fontWeight: '800', fontSize: 15, letterSpacing: 1 }}>
                  {activeTrip.bus_details?.license_plate ?? '–'}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: '#64748b', fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.7 }}>Ligne</Text>
                <Text style={{ color: '#F0F8FF', fontWeight: '800', fontSize: 15 }}>
                  {activeTrip.line_details?.code ?? activeTrip.line_details?.name ?? '–'}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: '#64748b', fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.7 }}>Passagers</Text>
                <Text style={{ color: '#06B6D4', fontWeight: '800', fontSize: 15 }}>
                  {activeTrip.passenger_count ?? 0}
                </Text>
              </View>
            </View>
            <PrimaryButton label="Gérer le trajet →" onPress={() => router.push('/(driver)/tracking' as never)} />
          </GlassCard>
        ) : (
          <PrimaryButton
            label="Démarrer un trajet"
            onPress={() => router.push('/(driver)/trip-start' as never)}
            icon="play-circle"
            size="lg"
          />
        )}

        {/* Stats */}
        {driver && (
          <>
            <SectionHeader title="Performances" action={{ label: 'Détails', onPress: () => router.push('/(driver)/performance' as never) }} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <StatCard icon="bus-clock" label="Trajets" value={totalTrips} />
              <StatCard icon="star" label="Note" value={parseFloat(String(driver.rating ?? 0)).toFixed(1)} iconColor="#f59e0b" />
              <StatCard icon="map-marker-distance" label="km" value={Math.round(parseFloat(String(driver.total_distance ?? 0)))} />
            </View>
          </>
        )}

        {/* Quick Actions */}
        <SectionHeader title="Actions rapides" />
        <View className="flex-row gap-3 flex-wrap">
          {[
            { icon: 'bus', label: 'Mes bus', route: '/(driver)/bus-management' },
            { icon: 'routes', label: 'Lignes', route: '/(driver)/line-selection' },
            { icon: 'calendar-clock', label: 'Horaires', route: '/(driver)/schedules' },
            { icon: 'star-outline', label: 'Avis', route: '/(driver)/ratings' },
            { icon: 'bus-clock', label: 'Mes trajets', route: '/(driver)/trips' },
          ].map((item) => (
            <TouchableOpacity key={item.route} onPress={() => router.push(item.route as never)} className="flex-1 min-w-[28%]">
              <GlassCard className="p-4 items-center gap-2">
                <MaterialCommunityIcons name={item.icon as never} size={24} color="#06B6D4" />
                <Text className="text-text-secondary text-xs text-center">{item.label}</Text>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Drawer — absolute overlay above the scroll view */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 2000 }} pointerEvents="box-none">
        <DrawerMenu
          visible={isDrawerVisible}
          onClose={() => setIsDrawerVisible(false)}
          items={drawerItems}
          user={user ? { first_name: user.first_name, last_name: user.last_name, email: user.email, avatar: user.avatar } : null}
        />
      </View>
    </SafeAreaView>
  );
}
