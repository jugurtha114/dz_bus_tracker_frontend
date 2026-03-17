import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/stores/auth.store';
import { Avatar } from '../../src/components/ui/Avatar';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;

const navItems = [
  { icon: 'view-dashboard-outline', label: 'Tableau de bord', route: '/(admin)/' },
  { icon: 'account-check-outline', label: 'Approbation chauffeurs', route: '/(admin)/driver-approval' },
  { icon: 'bus-alert', label: 'Approbation bus', route: '/(admin)/bus-approval' },
  { icon: 'bus', label: 'Gestion bus', route: '/(admin)/bus-management' },
  { icon: 'account-tie', label: 'Gestion chauffeurs', route: '/(admin)/driver-management' },
  { icon: 'routes', label: 'Lignes', route: '/(admin)/line-management' },
  { icon: 'map-marker-multiple', label: 'Arrêts', route: '/(admin)/stop-management' },
  { icon: 'calendar-clock', label: 'Horaires', route: '/(admin)/schedule-management' },
  { icon: 'alert-circle-outline', label: 'Perturbations', route: '/(admin)/disruptions' },
  { icon: 'account-group', label: 'Utilisateurs', route: '/(admin)/user-management' },
  { icon: 'alert', label: 'Anomalies', route: '/(admin)/anomaly-management' },
  { icon: 'map-clock', label: 'Suivi temps réel', route: '/(admin)/realtime-tracking' },
  { icon: 'chart-bar', label: 'Analytiques', route: '/(admin)/analytics' },
  { icon: 'bus-clock', label: 'Stats trajets', route: '/(admin)/trip-statistics' },
  { icon: 'trophy', label: 'Gamification', route: '/(admin)/gamification-management' },
];

function DrawerContent(props: DrawerContentComponentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const fullName = user ? `${user.first_name} ${user.last_name}` : 'Admin';

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      <SafeAreaView className="flex-1 bg-background-dark" edges={['top', 'bottom']}>
        {/* Profile Header */}
        <View className="px-4 py-4 border-b border-white/10 gap-3">
          <View className="flex-row items-center gap-3">
            <Avatar name={fullName} uri={user?.avatar} size="md" />
            <View className="flex-1">
              <Text className="text-text-primary font-bold text-sm">{fullName}</Text>
              <View className="glass-primary px-2 py-0.5 rounded-full self-start mt-0.5">
                <Text className="text-primary text-xs font-semibold">Admin</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Nav Items */}
        <View className="flex-1 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.route || (item.route === '/(admin)/' && pathname === '/(admin)');
            return (
              <TouchableOpacity
                key={item.route}
                onPress={() => { router.push(item.route as never); if (!isTablet) props.navigation.closeDrawer(); }}
                className={`flex-row items-center gap-3 px-4 py-3 mx-2 rounded-xl min-h-[48px] ${isActive ? 'glass-primary' : ''}`}
              >
                <MaterialCommunityIcons
                  name={item.icon as never}
                  size={20}
                  color={isActive ? '#00D4AA' : '#64748b'}
                />
                <Text className={`text-sm font-medium flex-1 ${isActive ? 'text-primary' : 'text-text-secondary'}`}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Logout */}
        <TouchableOpacity onPress={logout} className="flex-row items-center gap-3 px-4 py-4 border-t border-white/10 min-h-[56px]">
          <MaterialCommunityIcons name="logout" size={20} color="#ef4444" />
          <Text className="text-red-400 font-medium">Se déconnecter</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </DrawerContentScrollView>
  );
}

export default function AdminLayout() {
  return (
    <Drawer
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: isTablet ? 'permanent' : 'front',
        drawerStyle: { backgroundColor: '#060F1E', width: 280, borderRightColor: 'rgba(255,255,255,0.08)', borderRightWidth: 1 },
        overlayColor: 'rgba(0,0,0,0.6)',
      }}
    />
  );
}
