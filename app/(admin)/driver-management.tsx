import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { DriverCard } from '../../src/components/cards/DriverCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { DriverService } from '../../src/services/driver.service';
import type { Driver } from '../../src/types/driver.types';

export default function DriverManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Driver>(
    (page, pageSize) => DriverService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Gestion des chauffeurs" showBack variant="glass" />
      <PaginatedList
        data={data} renderItem={({ item }) => <View className="px-4"><DriverCard driver={item} /></View>}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun chauffeur" emptyIcon="account-tie" estimatedItemSize={120} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
