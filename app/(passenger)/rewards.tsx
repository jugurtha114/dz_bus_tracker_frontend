import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { useGamificationStore } from '../../src/stores/gamification.store';
import { GamificationService } from '../../src/services/gamification.service';

const levelColors: Record<string, string> = { bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700', platinum: '#e5e4e2' };
const levelIcons: Record<string, string> = { bronze: 'medal-outline', silver: 'medal', gold: 'trophy', platinum: 'star-circle' };
const LEVEL_MIN_POINTS: Record<string, number> = { bronze: 0, silver: 100, gold: 500, platinum: 2000 };
const LEVEL_MAX_POINTS: Record<string, number> = { bronze: 100, silver: 500, gold: 2000, platinum: 10000 };

export default function RewardsScreen() {
  const router = useRouter();
  const { reputation, currency, setReputation, setCurrency, rewards, setRewards } = useGamificationStore();
  const [isLoading, setIsLoading] = React.useState(!reputation && !currency);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const load = React.useCallback((refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(true);
    Promise.all([
      GamificationService.getMyReputation().then(setReputation),
      GamificationService.getMyCurrency().then(setCurrency),
      GamificationService.getRewards().then(setRewards),
    ]).catch(() => {}).finally(() => { setIsLoading(false); setIsRefreshing(false); });
  }, [setReputation, setCurrency, setRewards]);

  useEffect(() => { load(); }, [load]);

  const level = reputation?.level ?? 'bronze';
  const levelColor = levelColors[level];
  const pts = reputation?.points ?? 0;
  const minPts = LEVEL_MIN_POINTS[level];
  const maxPts = LEVEL_MAX_POINTS[level];
  const progress = maxPts > minPts ? Math.min(1, (pts - minPts) / (maxPts - minPts)) : 1;

  if (isLoading) {
    return (
      <ScreenContainer>
        <AppBar title="Récompenses" showBack variant="glass" />
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonLoader height={140} borderRadius={14} />
          <SkeletonLoader height={72} borderRadius={14} />
          <SkeletonLoader height={80} borderRadius={14} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable onRefresh={() => load(true)} refreshing={isRefreshing}>
      <AppBar title="Récompenses" showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        {/* Reputation Card */}
        <GlassCard variant="primary" className="p-5 gap-4">
          <View className="flex-row items-center gap-3">
            <View className="w-14 h-14 rounded-full items-center justify-center" style={{ backgroundColor: `${levelColor}20`, borderWidth: 2, borderColor: levelColor }}>
              <MaterialCommunityIcons name={levelIcons[level] as never} size={28} color={levelColor} />
            </View>
            <View className="flex-1">
              <Text className="text-text-secondary text-xs uppercase tracking-wider">Niveau</Text>
              <Text className="text-text-primary font-black text-xl capitalize">{level}</Text>
              <Text className="text-primary text-sm font-bold">{reputation?.points ?? 0} pts</Text>
            </View>
            <View className="items-end">
              <Text className="text-text-secondary text-xs">Multiplicateur</Text>
              <Text className="font-black text-2xl" style={{ color: levelColor }}>×{reputation?.multiplier ?? 1}</Text>
            </View>
          </View>
          <View className="gap-1.5">
            <View className="flex-row justify-between">
              <Text className="text-text-secondary text-xs">Prochain niveau</Text>
              <Text className="text-text-secondary text-xs">{LEVEL_MAX_POINTS[level]} pts</Text>
            </View>
            <ProgressBar progress={Math.min(progress, 1)} disableAutoColor />
          </View>
        </GlassCard>

        {/* Balance */}
        <GlassCard className="p-4 flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-xl glass-primary items-center justify-center">
            <MaterialCommunityIcons name="cash" size={24} color="#06B6D4" />
          </View>
          <View className="flex-1">
            <Text className="text-text-secondary text-xs">Solde DZ Coins</Text>
            <Text className="text-text-primary font-black text-2xl">{currency?.balance ?? 0}</Text>
          </View>
          <View className="gap-1">
            <Text className="text-text-muted text-xs text-right">Gagné: {currency?.total_earned ?? 0}</Text>
            <Text className="text-text-muted text-xs text-right">Dépensé: {currency?.total_spent ?? 0}</Text>
          </View>
        </GlassCard>

        {/* Stats */}
        <SectionHeader
          title="Statistiques"
          action={{ label: 'Historique', onPress: () => router.push('/(passenger)/currency-transactions' as never) }}
        />
        <View className="flex-row gap-3">
          <GlassCard className="flex-1 p-4 items-center gap-1">
            <MaterialCommunityIcons name="check-decagram" size={24} color="#06B6D4" />
            <Text className="text-text-primary font-black text-xl">{reputation?.verified_reports ?? 0}</Text>
            <Text className="text-text-secondary text-xs text-center">Signalements vérifiés</Text>
          </GlassCard>
          <GlassCard className="flex-1 p-4 items-center gap-1">
            <MaterialCommunityIcons name="percent" size={24} color="#3b82f6" />
            <Text className="text-text-primary font-black text-xl">{Math.round((reputation?.accuracy_rate ?? 0) * 100)}%</Text>
            <Text className="text-text-secondary text-xs text-center">Précision</Text>
          </GlassCard>
        </View>

        {/* Quick Actions */}
        <SectionHeader title="Actions rapides" />
        <View className="gap-2">
          <TouchableOpacity onPress={() => router.push('/(passenger)/leaderboard' as never)} activeOpacity={0.8}>
            <GlassCard className="p-4 flex-row items-center gap-3">
              <MaterialCommunityIcons name="podium" size={20} color="#f59e0b" />
              <Text className="text-text-primary font-medium flex-1">Classement</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
            </GlassCard>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(passenger)/premium-store' as never)} activeOpacity={0.8}>
            <GlassCard className="p-4 flex-row items-center gap-3">
              <MaterialCommunityIcons name="gift-outline" size={20} color="#06B6D4" />
              <Text className="text-text-primary font-medium flex-1">Boutique premium</Text>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
            </GlassCard>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  );
}
