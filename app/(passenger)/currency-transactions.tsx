import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { GamificationService } from '../../src/services/gamification.service';
import type { CurrencyTransaction } from '../../src/types/gamification.types';

export default function CurrencyTransactionsScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<CurrencyTransaction>(
    (page, pageSize) => GamificationService.getTransactions({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, [initialLoad]);

  return (
    <ScreenContainer>
      <AppBar title="Historique DZ Coins" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => {
          const isEarned = item.amount > 0;
          return (
            <View className="px-4">
              <GlassCard className="p-4 flex-row items-center gap-3">
                <View className={`w-10 h-10 rounded-xl items-center justify-center ${isEarned ? 'glass-primary' : 'bg-red-500/15'}`}>
                  <MaterialCommunityIcons
                    name={isEarned ? 'plus-circle' : 'minus-circle'}
                    size={20}
                    color={isEarned ? '#06B6D4' : '#ef4444'}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-text-primary font-medium text-sm">{item.description}</Text>
                  <Text className="text-text-muted text-xs">{new Date(item.created_at).toLocaleDateString('fr-DZ')}</Text>
                </View>
                <Text className={`font-bold text-base ${isEarned ? 'text-primary' : 'text-red-400'}`}>
                  {isEarned ? '+' : ''}{item.amount}
                </Text>
              </GlassCard>
            </View>
          );
        }}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune transaction" emptyIcon="currency-usd-off"
        estimatedItemSize={72} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
