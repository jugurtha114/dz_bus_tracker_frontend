import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BusCard } from '../../src/components/cards/BusCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { DisruptionBanner } from '../../src/components/shared/DisruptionBanner';
import { DrawerMenu, type DrawerItem } from '../../src/components/shared/DrawerMenu';
import { useActiveBuses } from '../../src/hooks/useActiveBuses';
import { useBusesStore } from '../../src/stores/buses.store';
import { useNotificationsStore } from '../../src/stores/notifications.store';
import { useAuthStore } from '../../src/stores/auth.store';
import { MapWrapper } from '../../src/components/map/MapWrapper';
import { useLocation } from '../../src/hooks/useLocation';
import { DisruptionService } from '../../src/services/disruption.service';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function PassengerHomeScreen() {
  const router = useRouter();
  const busesMap = useBusesStore((s) => s.buses);
  const activeBusIds = useBusesStore((s) => s.activeBuses);
  const activeBuses = useMemo(
    () => activeBusIds.map((id) => busesMap.get(id)!).filter(Boolean),
    [activeBusIds, busesMap]
  );
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const { user, logout } = useAuthStore();
  useActiveBuses();

  // Drawer state
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);

  // Get user location for map centering and blue dot display
  const { location: userLocation } = useLocation({ watch: false });

  // Active disruption count for banner
  const [disruptionCount, setDisruptionCount] = useState(0);
  useEffect(() => {
    DisruptionService.getActive().then((d) => setDisruptionCount(Array.isArray(d) ? d.length : 0)).catch(() => {});
  }, []);

  const handleBusPress = useCallback(
    (id: string) => {
      router.push(`/(passenger)/bus/${id}` as never);
    },
    [router]
  );

  const drawerItems: DrawerItem[] = [
    {
      icon: 'bell-outline',
      label: 'Notifications',
      onPress: () => router.push('/(passenger)/notifications' as never),
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      icon: 'cog-outline',
      label: 'Paramètres',
      onPress: () => router.push('/(passenger)/settings' as never),
    },
    {
      icon: 'trophy-outline',
      label: 'Classement',
      onPress: () => router.push('/(passenger)/leaderboard' as never),
    },
    {
      icon: 'information-outline',
      label: 'À propos',
      onPress: () => router.push('/(passenger)/about' as never),
    },
    {
      icon: 'help-circle-outline',
      label: 'Aide',
      onPress: () => router.push('/(passenger)/help' as never),
    },
    {
      icon: 'logout',
      label: 'Déconnexion',
      onPress: () => logout(),
      danger: true,
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#030d1a' }}>
      {/* Map fills entire screen */}
      <MapWrapper
        buses={activeBuses as any}
        onBusPress={handleBusPress}
        style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        userLocation={userLocation}
        showUserLocation={true}
      />

      {/* AppBar overlay */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }}>
        <SafeAreaView edges={['top']}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 16,
              paddingVertical: 10,
              gap: 10,
            }}
          >
            {/* Hamburger menu button */}
            <TouchableOpacity
              onPress={() => setIsDrawerVisible(true)}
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

            {/* Search bar */}
            <TouchableOpacity
              onPress={() => router.push('/(passenger)/search' as never)}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: 'rgba(10,22,30,0.85)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.12)',
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}
            >
              <MaterialCommunityIcons name="magnify" size={16} color="#64748b" />
              <Text style={{ color: '#64748b', fontSize: 14 }}>Rechercher une ligne...</Text>
            </TouchableOpacity>

            {/* Notifications bell */}
            <TouchableOpacity
              onPress={() => router.push('/(passenger)/notifications' as never)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(10,22,30,0.85)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityLabel="Notifications"
            >
              <MaterialCommunityIcons name="bell-outline" size={20} color="#f1f5f3" />
              {unreadCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    backgroundColor: '#ef4444',
                    borderRadius: 8,
                    minWidth: 14,
                    height: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>
                    {unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Bottom panel */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          backgroundColor: 'rgba(10,22,30,0.95)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(6,182,212,0.2)',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          paddingBottom: 20,
          maxHeight: SCREEN_HEIGHT * 0.45,
        }}
      >
        {/* Handle */}
        <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
          <View
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              backgroundColor: 'rgba(255,255,255,0.15)',
            }}
          />
        </View>
        <View style={{ paddingHorizontal: 16 }}>
          <DisruptionBanner count={disruptionCount} route="/(passenger)/disruptions" />
          <SectionHeader
            title={`${activeBuses.length} bus actifs`}
            action={{
              label: 'Voir tout',
              onPress: () => router.push('/(passenger)/search' as never),
            }}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingBottom: 8 }}
        >
          {activeBuses.map((bus) => (
            <View key={bus.id} style={{ width: 220 }}>
              <BusCard bus={bus} onPress={() => handleBusPress(bus.id)} />
            </View>
          ))}
          {activeBuses.length === 0 && (
            <View style={{ padding: 20 }}>
              <Text style={{ color: '#64748b', fontSize: 14 }}>
                Aucun bus actif pour le moment
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Drawer — rendered at zIndex above everything */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 2000 }} pointerEvents="box-none">
        <DrawerMenu
          visible={isDrawerVisible}
          onClose={() => setIsDrawerVisible(false)}
          items={drawerItems}
          user={user ? { first_name: user.first_name, last_name: user.last_name, email: user.email, avatar: user.avatar } : null}
        />
      </View>
    </View>
  );
}
