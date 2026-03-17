import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { AnomalyCard } from '../../src/components/cards/AnomalyCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { AnomalyService } from '../../src/services/anomaly.service';
import type { Anomaly } from '../../src/types/tracking.types';

export default function AnomalyManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Anomaly>(
    (page, pageSize) => AnomalyService.list({ page, page_size: pageSize, status: 'open' })
  );
  useEffect(() => { initialLoad(); }, []);

  const handleResolve = async (id: string) => { await AnomalyService.resolve(id); refresh(); };

  return (
    <ScreenContainer>
      <AppBar title="Anomalies" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <AnomalyCard anomaly={item} onResolve={() => handleResolve(item.id)} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune anomalie ouverte" emptyIcon="check-circle-outline"
        estimatedItemSize={120} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
