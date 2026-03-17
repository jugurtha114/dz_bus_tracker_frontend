import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { LineCard } from '../../src/components/cards/LineCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { LineService } from '../../src/services/line.service';
import type { Line } from '../../src/types/line.types';

export default function LineManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Line>(
    (page, pageSize) => LineService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Gestion des lignes" showBack variant="glass" />
      <PaginatedList
        data={data} renderItem={({ item }) => <View className="px-4"><LineCard line={item} /></View>}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune ligne" emptyIcon="routes" estimatedItemSize={72} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
