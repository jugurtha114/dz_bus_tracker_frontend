import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { InfoRow } from '../../src/components/ui/InfoRow';
import { DangerButton } from '../../src/components/ui/DangerButton';
import { useAuthStore } from '../../src/stores/auth.store';

export default function DriverProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  if (!user) return null;
  const fullName = `${user.first_name} ${user.last_name}`;

  return (
    <ScreenContainer scrollable>
      <AppBar title="Mon profil" variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard variant="primary" className="p-5">
          <View className="flex-row items-center gap-4">
            <Avatar uri={user.avatar} name={fullName} size="xl" />
            <View className="flex-1 gap-1">
              <Text className="text-text-primary font-black text-xl">{fullName}</Text>
              <Text className="text-text-secondary text-sm">{user.email}</Text>
              <View className="glass-primary px-2 py-0.5 rounded-full self-start mt-1">
                <Text className="text-primary text-xs font-semibold">Chauffeur</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        <GlassCard className="px-4 py-2">
          <InfoRow icon="email-outline" label="Email" value={user.email} />
          <InfoRow icon="phone-outline" label="Téléphone" value={user.phone || 'Non renseigné'} />
        </GlassCard>

        <GlassCard className="px-4 py-2">
          {[
            { icon: 'chart-line', label: 'Performance', route: '/(driver)/performance' },
            { icon: 'bus-clock', label: 'Mes trajets', route: '/(driver)/trips' },
            { icon: 'calendar-clock', label: 'Mes horaires', route: '/(driver)/schedules' },
            { icon: 'star-outline', label: 'Mes avis', route: '/(driver)/ratings' },
            { icon: 'bus', label: 'Gestion des bus', route: '/(driver)/bus-management' },
            { icon: 'bell-outline', label: 'Notifications', route: '/(driver)/notifications' },
            { icon: 'cog-outline', label: 'Paramètres', route: '/(driver)/settings' },
          ].map((item) => (
            <TouchableOpacity key={item.route} onPress={() => router.push(item.route as never)} className="flex-row items-center gap-3 py-4 min-h-[52px]">
              <View className="w-8 h-8 rounded-lg glass-primary items-center justify-center">
                <MaterialCommunityIcons name={item.icon as never} size={16} color="#06B6D4" />
              </View>
              <Text className="text-text-primary font-medium flex-1">{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
            </TouchableOpacity>
          ))}
        </GlassCard>

        <DangerButton label="Se déconnecter" onPress={logout} icon="logout" />
      </View>
    </ScreenContainer>
  );
}
