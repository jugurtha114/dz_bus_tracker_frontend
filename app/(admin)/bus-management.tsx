import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { BusCard } from '../../src/components/cards/BusCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { BusService } from '../../src/services/bus.service';
import type { Bus } from '../../src/types/bus.types';

export default function AdminBusManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Bus>(
    (page, pageSize) => BusService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Gestion des bus" showBack variant="glass" />
      <PaginatedList
        data={data} renderItem={({ item }) => <View className="px-4"><BusCard bus={item} /></View>}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun bus" emptyIcon="bus" estimatedItemSize={88} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
