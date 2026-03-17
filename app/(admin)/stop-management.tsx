import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { StopCard } from '../../src/components/cards/StopCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { StopService } from '../../src/services/stop.service';
import type { Stop } from '../../src/types/stop.types';

export default function StopManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Stop>(
    (page, pageSize) => StopService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Gestion des arrêts" showBack variant="glass" />
      <PaginatedList
        data={data} renderItem={({ item }) => <View className="px-4"><StopCard stop={item} /></View>}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun arrêt" emptyIcon="map-marker-multiple" estimatedItemSize={72} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
