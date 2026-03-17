import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { InfoRow } from '../../src/components/ui/InfoRow';
import { Divider } from '../../src/components/ui/Divider';
import { DangerButton } from '../../src/components/ui/DangerButton';
import { useAuthStore } from '../../src/stores/auth.store';

interface MenuItem { icon: string; label: string; route: string; badge?: number }

const menuItems: MenuItem[] = [
  { icon: 'gift-outline', label: 'Récompenses', route: '/(passenger)/rewards' },
  { icon: 'podium', label: 'Classement', route: '/(passenger)/leaderboard' },
  { icon: 'shield-star-outline', label: 'Réputation', route: '/(passenger)/reputation' },
  { icon: 'bell-outline', label: 'Notifications', route: '/(passenger)/notifications' },
  { icon: 'tune', label: 'Préférences notifications', route: '/(passenger)/notification-preferences' },
  { icon: 'cog-outline', label: 'Paramètres', route: '/(passenger)/settings' },
  { icon: 'help-circle-outline', label: 'Aide', route: '/(passenger)/help' },
  { icon: 'information-outline', label: 'À propos', route: '/(passenger)/about' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  if (!user) return null;

  const fullName = `${user.first_name} ${user.last_name}`;

  return (
    <ScreenContainer scrollable>
      <AppBar title="Profil" variant="glass" />
      <View className="px-4 pt-4 gap-4">
        {/* Profile Card */}
        <GlassCard variant="primary" className="p-5">
          <View className="flex-row items-center gap-4">
            <Avatar uri={user.avatar} name={fullName} size="xl" />
            <View className="flex-1 gap-1">
              <Text className="text-text-primary font-bold text-xl">{fullName}</Text>
              <Text className="text-text-secondary text-sm">{user.email}</Text>
              <View className="glass-primary px-2 py-0.5 rounded-full self-start mt-1">
                <Text className="text-primary text-xs font-semibold capitalize">Passager</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Info */}
        <GlassCard className="px-4 py-2">
          <InfoRow icon="email-outline" label="Email" value={user.email} />
          <InfoRow icon="phone-outline" label="Téléphone" value={user.phone || 'Non renseigné'} />
          <InfoRow icon="calendar-outline" label="Membre depuis" value={user.date_joined ? new Date(user.date_joined).toLocaleDateString('fr-DZ') : 'N/A'} />
        </GlassCard>

        {/* Menu */}
        <GlassCard className="px-4 py-2">
          {menuItems.map((item, i) => (
            <TouchableOpacity
              key={item.route}
              onPress={() => router.push(item.route as never)}
              className="flex-row items-center gap-3 py-4 min-h-[52px]"
            >
              <View className="w-8 h-8 rounded-lg glass-primary items-center justify-center">
                <MaterialCommunityIcons name={item.icon as never} size={16} color="#00D4AA" />
              </View>
              <Text className="text-text-primary font-medium flex-1">{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
              {i < menuItems.length - 1 && <Divider className="absolute bottom-0 left-11 right-0" />}
            </TouchableOpacity>
          ))}
        </GlassCard>

        <DangerButton label="Se déconnecter" onPress={logout} icon="logout" />
      </View>
    </ScreenContainer>
  );
}
