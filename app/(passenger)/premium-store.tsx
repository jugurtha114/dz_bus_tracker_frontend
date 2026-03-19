import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { useGamificationStore } from '../../src/stores/gamification.store';
import { GamificationService } from '../../src/services/gamification.service';
import type { Reward } from '../../src/types/gamification.types';

export default function PremiumStoreScreen() {
  const { rewards, setRewards, currency } = useGamificationStore();
  const [isLoading, setIsLoading] = useState(rewards.length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);

  const loadRewards = (refreshing = false) => {
    if (!refreshing) setIsLoading(true);
    GamificationService.getRewards()
      .then(setRewards)
      .catch(() => {})
      .finally(() => { setIsLoading(false); setIsRefreshing(false); });
  };

  useEffect(() => { loadRewards(); }, []);

  const handleRedeem = async (reward: Reward) => {
    if ((currency?.balance ?? 0) < reward.cost_coins) {
      Alert.alert('Solde insuffisant', `Vous avez ${currency?.balance ?? 0} DZ Coins, mais ce produit coûte ${reward.cost_coins} coins.`);
      return;
    }
    setRedeemingId(reward.id);
    try {
      await GamificationService.redeemReward(reward.id);
      useGamificationStore.getState().updateBalance(-reward.cost_coins);
      Alert.alert('Succès !', `${reward.name} a été échangé avec succès.`);
    } catch (err: unknown) {
      const e = err as { detail?: string; message?: string };
      Alert.alert('Erreur', e.detail ?? e.message ?? 'Impossible d\'échanger cette récompense.');
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <ScreenContainer>
      <AppBar title="Boutique Premium" showBack variant="glass" />
      <View className="px-4 pt-3 pb-2">
        <GlassCard className="p-3 flex-row items-center gap-2">
          <MaterialCommunityIcons name="cash" size={20} color="#06B6D4" />
          <Text className="text-text-primary font-bold">Solde: {currency?.balance ?? 0} DZ Coins</Text>
        </GlassCard>
      </View>
      <PaginatedList
        data={rewards}
        renderItem={({ item }) => (
          <View className="px-4">
            <GlassCard className="p-4 flex-row items-center gap-3">
              <View className="w-12 h-12 rounded-xl glass-primary items-center justify-center">
                <MaterialCommunityIcons name="gift" size={24} color="#06B6D4" />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-text-primary font-semibold">{item.name}</Text>
                <Text className="text-text-secondary text-xs" numberOfLines={2}>{item.description}</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleRedeem(item)}
                disabled={!item.is_active || redeemingId === item.id}
                className={`px-3 py-2 rounded-xl min-h-[44px] justify-center ${item.is_active && (currency?.balance ?? 0) >= item.cost_coins ? 'glass-primary' : 'bg-white/5'}`}
              >
                {redeemingId === item.id ? (
                  <ActivityIndicator size="small" color="#06B6D4" />
                ) : (
                  <Text className={`text-xs font-bold ${item.is_active && (currency?.balance ?? 0) >= item.cost_coins ? 'text-primary' : 'text-text-muted'}`}>{item.cost_coins} coins</Text>
                )}
              </TouchableOpacity>
            </GlassCard>
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={() => { setIsRefreshing(true); loadRewards(true); }}
        emptyTitle="Boutique vide" emptyIcon="gift-off-outline"
        estimatedItemSize={88} contentContainerStyle={{ paddingTop: 8 }}
      />
    </ScreenContainer>
  );
}
