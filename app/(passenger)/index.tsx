import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Dimensions, PanResponder, Animated, Alert,
} from 'react-native';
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

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Snap heights for the bottom sheet (bottom → peek → half)
const SNAP_PEEK = SCREEN_HEIGHT * 0.22;
const SNAP_HALF = SCREEN_HEIGHT * 0.48;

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

  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const { location: userLocation } = useLocation({ watch: false });
  const [disruptionCount, setDisruptionCount] = useState(0);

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

  useEffect(() => {
    DisruptionService.getActive()
      .then((d) => setDisruptionCount(Array.isArray(d) ? d.length : 0))
      .catch(() => {});
  }, []);

  // ── Bottom sheet drag gesture ───────────────────────────────────────────
  const sheetHeight = useRef(new Animated.Value(SNAP_PEEK)).current;
  const lastHeight = useRef(SNAP_PEEK);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6,
      onPanResponderMove: (_, g) => {
        const next = Math.max(SNAP_PEEK * 0.6, Math.min(SNAP_HALF, lastHeight.current - g.dy));
        sheetHeight.setValue(next);
      },
      onPanResponderRelease: (_, g) => {
        const current = lastHeight.current - g.dy;
        const snapTo = current > (SNAP_PEEK + SNAP_HALF) / 2 ? SNAP_HALF : SNAP_PEEK;
        lastHeight.current = snapTo;
        Animated.spring(sheetHeight, { toValue: snapTo, useNativeDriver: false, tension: 80, friction: 11 }).start();
      },
    })
  ).current;

  // ── Direction detection helper ──────────────────────────────────────────
  const getBusApproaching = useCallback((bus: any): boolean | null => {
    if (!userLocation || bus.latitude == null || bus.longitude == null || bus.heading == null) return null;
    const dLon = (userLocation.longitude - bus.longitude) * Math.PI / 180;
    const lat1 = bus.latitude * Math.PI / 180;
    const lat2 = userLocation.latitude * Math.PI / 180;
    const x = Math.sin(dLon) * Math.cos(lat2);
    const y = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    const bearingToUser = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360;
    const diff = Math.abs(bus.heading - bearingToUser);
    return (diff > 180 ? 360 - diff : diff) < 90;
  }, [userLocation]);

  // ── Bus press ───────────────────────────────────────────────────────────
  const handleBusPress = useCallback(
    (id: string) => router.push(`/(passenger)/bus/${id}` as never),
    [router]
  );

  // ── Quick action buttons ────────────────────────────────────────────────
  const quickActions = [
    { icon: 'magnify', label: 'Lignes', onPress: () => router.push('/(passenger)/search' as never) },
    { icon: 'map-marker-alert-outline', label: 'Signaler', onPress: () => router.push('/(passenger)/waiting-report' as never) },
    { icon: 'flash-outline', label: 'Perturbations', onPress: () => router.push('/(passenger)/disruptions' as never), badge: disruptionCount > 0 ? disruptionCount : undefined },
    { icon: 'history', label: 'Historique', onPress: () => router.push('/(passenger)/activity' as never) },
  ];

  // ── Drawer items ────────────────────────────────────────────────────────
  const drawerItems: DrawerItem[] = [
    {
      icon: 'bell-outline',
      label: 'Notifications',
      onPress: () => router.push('/(passenger)/notifications' as never),
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { icon: 'cog-outline', label: 'Paramètres', onPress: () => router.push('/(passenger)/settings' as never) },
    { icon: 'trophy-outline', label: 'Classement', onPress: () => router.push('/(passenger)/leaderboard' as never) },
    { icon: 'information-outline', label: 'À propos', onPress: () => router.push('/(passenger)/about' as never) },
    { icon: 'help-circle-outline', label: 'Aide', onPress: () => router.push('/(passenger)/help' as never) },
    { icon: 'logout', label: 'Déconnexion', onPress: handleLogout, danger: true },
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
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            paddingHorizontal: 16, paddingVertical: 10, gap: 10,
          }}>
            {/* Hamburger */}
            <TouchableOpacity
              onPress={() => setIsDrawerVisible(true)}
              hitSlop={{ top: 1, bottom: 1, left: 1, right: 1 }}
              accessibilityLabel="Ouvrir le menu"
              accessibilityRole="button"
              style={{
                width: 42, height: 42, borderRadius: 13,
                backgroundColor: 'rgba(6,182,212,0.15)',
                borderWidth: 1.5, borderColor: 'rgba(6,182,212,0.35)',
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <MaterialCommunityIcons name="menu" size={22} color="#06B6D4" />
            </TouchableOpacity>

            {/* Search bar */}
            <TouchableOpacity
              onPress={() => router.push('/(passenger)/search' as never)}
              accessibilityLabel="Rechercher une ligne ou arrêt"
              accessibilityRole="search"
              style={{
                flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
                backgroundColor: 'rgba(6,15,30,0.88)',
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
                borderRadius: 13, paddingHorizontal: 14, minHeight: 44,
              }}
            >
              <MaterialCommunityIcons name="magnify" size={16} color="#475569" />
              <Text style={{ color: '#475569', fontSize: 14, flex: 1 }}>Rechercher une ligne ou arrêt...</Text>
            </TouchableOpacity>

            {/* Notifications bell */}
            <TouchableOpacity
              onPress={() => router.push('/(passenger)/notifications' as never)}
              hitSlop={{ top: 1, bottom: 1, left: 1, right: 1 }}
              style={{
                width: 42, height: 42, borderRadius: 13,
                backgroundColor: 'rgba(6,15,30,0.88)',
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center', justifyContent: 'center',
              }}
              accessibilityLabel="Notifications"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="bell-outline" size={21} color="#94a3b8" />
              {unreadCount > 0 && (
                <View style={{
                  position: 'absolute', top: 5, right: 5,
                  backgroundColor: '#ef4444', borderRadius: 7,
                  minWidth: 14, height: 14,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ color: '#fff', fontSize: 8, fontWeight: '800' }}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Bottom sheet (draggable) */}
      <Animated.View
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: sheetHeight,
          zIndex: 1000,
          backgroundColor: 'rgba(6,15,30,0.97)',
          borderTopWidth: 1, borderTopColor: 'rgba(6,182,212,0.2)',
          borderTopLeftRadius: 22, borderTopRightRadius: 22,
        }}
        {...panResponder.panHandlers}
      >
        {/* Drag handle */}
        <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 2 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.13)' }} />
        </View>

        {/* Quick actions row */}
        <View style={{
          flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 8,
        }}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.label}
              onPress={action.onPress}
              style={{
                flex: 1, alignItems: 'center', gap: 4, paddingVertical: 8,
                backgroundColor: 'rgba(255,255,255,0.04)',
                borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                position: 'relative',
              }}
              accessibilityLabel={action.label}
              accessibilityRole="button"
            >
              <View style={{ position: 'relative' }}>
                <MaterialCommunityIcons name={action.icon as never} size={20} color="#06B6D4" />
                {action.badge != null && (
                  <View style={{
                    position: 'absolute', top: -4, right: -6,
                    backgroundColor: '#EF4444', borderRadius: 6,
                    minWidth: 14, height: 14,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ color: '#fff', fontSize: 8, fontWeight: '800' }}>{action.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={{ color: '#64748b', fontSize: 10, fontWeight: '600' }}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Disruption banner (if any) */}
        {disruptionCount > 0 && (
          <View style={{ paddingBottom: 4 }}>
            <DisruptionBanner count={disruptionCount} route="/(passenger)/disruptions" />
          </View>
        )}

        {/* Active buses section */}
        <View style={{ paddingHorizontal: 16, paddingTop: 2 }}>
          <SectionHeader
            title={activeBuses.length > 0 ? `${activeBuses.length} bus actifs` : 'Bus actifs'}
            action={activeBuses.length > 0 ? {
              label: 'Voir tout',
              onPress: () => router.push('/(passenger)/search' as never),
            } : undefined}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 12 }}
        >
          {activeBuses.map((bus) => (
            <View key={bus.id} style={{ width: 210 }}>
              <BusCard bus={bus} onPress={() => handleBusPress(bus.id)} approaching={getBusApproaching(bus)} />
            </View>
          ))}
          {activeBuses.length === 0 && (
            <View style={{ paddingVertical: 16, paddingHorizontal: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="bus-clock" size={20} color="#334155" />
                <Text style={{ color: '#475569', fontSize: 13 }}>Aucun bus actif pour le moment</Text>
              </View>
            </View>
          )}
        </ScrollView>
      </Animated.View>

      {/* Drawer — above everything */}
      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 2000 }}
        pointerEvents="box-none"
      >
        <DrawerMenu
          visible={isDrawerVisible}
          onClose={() => setIsDrawerVisible(false)}
          items={drawerItems}
          user={user ? {
            first_name: user.first_name, last_name: user.last_name,
            email: user.email, avatar: user.avatar,
          } : null}
        />
      </View>
    </View>
  );
}
