import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { LineCard } from '../../src/components/cards/LineCard';
import { SearchBar } from '../../src/components/forms/SearchBar';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { LineService } from '../../src/services/line.service';
import type { Line } from '../../src/types/line.types';

export default function LineSelectionScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { data, isLoading, isRefreshing, error, refresh, loadMore, hasMore, initialLoad } = usePagination<Line>(
    (page, pageSize) => LineService.list({ page, page_size: pageSize, search })
  );

  useEffect(() => { initialLoad(); }, [search, initialLoad]);

  return (
    <ScreenContainer>
      <AppBar title="Lignes disponibles" showBack variant="glass" />
      <View className="px-4 pt-3 pb-2"><SearchBar placeholder="Rechercher une ligne..." onSearch={setSearch} /></View>
      <PaginatedList
        data={data}
        renderItem={({ item }) => <View className="px-4"><LineCard line={item} onPress={() => router.push(`/(driver)/trip-start?lineId=${item.id}` as never)} /></View>}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune ligne" emptyIcon="route" estimatedItemSize={72} contentContainerStyle={{ paddingTop: 8 }}
      />
    </ScreenContainer>
  );
}
