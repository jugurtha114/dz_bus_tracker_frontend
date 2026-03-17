import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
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
  useEffect(() => { GamificationService.getRewards().then(setRewards).catch(() => {}); }, []);

  const handleRedeem = async (reward: Reward) => {
    try {
      const result = await GamificationService.redeemReward(reward.id);
      useGamificationStore.getState().updateBalance(-reward.cost);
    } catch {}
  };

  return (
    <ScreenContainer>
      <AppBar title="Boutique Premium" showBack variant="glass" />
      <View className="px-4 pt-3 pb-2">
        <GlassCard className="p-3 flex-row items-center gap-2">
          <MaterialCommunityIcons name="currency-usd-circle" size={20} color="#21c45d" />
          <Text className="text-text-primary font-bold">Solde: {currency?.balance ?? 0} DZ Coins</Text>
        </GlassCard>
      </View>
      <PaginatedList
        data={rewards}
        renderItem={({ item }) => (
          <View className="px-4">
            <GlassCard className="p-4 flex-row items-center gap-3">
              <View className="w-12 h-12 rounded-xl glass-primary items-center justify-center">
                <MaterialCommunityIcons name="gift" size={24} color="#21c45d" />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-text-primary font-semibold">{item.name}</Text>
                <Text className="text-text-secondary text-xs" numberOfLines={2}>{item.description}</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleRedeem(item)}
                disabled={!item.is_available || (currency?.balance ?? 0) < item.cost}
                className={`px-3 py-2 rounded-xl min-h-[44px] justify-center ${item.is_available ? 'glass-primary' : 'bg-white/5'}`}
              >
                <Text className={`text-xs font-bold ${item.is_available ? 'text-primary' : 'text-text-muted'}`}>{item.cost} coins</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={false} emptyTitle="Boutique vide" emptyIcon="gift-off-outline"
        estimatedItemSize={88} contentContainerStyle={{ paddingTop: 8 }}
      />
    </ScreenContainer>
  );
}
