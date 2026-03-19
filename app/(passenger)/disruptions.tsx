import React, { useEffect, useState, useCallback } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { DisruptionCard } from '../../src/components/cards/DisruptionCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { DisruptionService } from '../../src/services/disruption.service';
import type { ServiceDisruption } from '../../src/types/disruption.types';

export default function DisruptionsScreen() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<ServiceDisruption>(
    (page, pageSize) => DisruptionService.list({ page, page_size: pageSize, status: 'active' })
  );
  useEffect(() => { initialLoad(); }, [initialLoad]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <ScreenContainer>
      <AppBar title="Perturbations" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <DisruptionCard
              disruption={item}
              onPress={() => toggleExpand(item.id)}
              expanded={expandedId === item.id}
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune perturbation" emptyMessage="Le service fonctionne normalement." emptyIcon="check-circle-outline"
        estimatedItemSize={120} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
