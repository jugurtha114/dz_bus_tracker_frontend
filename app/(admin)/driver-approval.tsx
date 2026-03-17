import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { DriverCard } from '../../src/components/cards/DriverCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { DriverService } from '../../src/services/driver.service';
import { useAdminStore } from '../../src/stores/admin.store';
import type { Driver } from '../../src/types/driver.types';

export default function DriverApprovalScreen() {
  const removeDriver = useAdminStore((s) => s.removeDriver);
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Driver>(
    (page, pageSize) => DriverService.getPending()
  );
  useEffect(() => { initialLoad(); }, []);

  const handleApprove = async (id: string) => {
    await DriverService.approve(id);
    removeDriver(id);
    refresh();
  };

  const handleReject = async (id: string) => {
    await DriverService.reject(id, 'Documents non conformes');
    removeDriver(id);
    refresh();
  };

  return (
    <ScreenContainer>
      <AppBar title="Approbation chauffeurs" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <DriverCard
              driver={item}
              showActions
              onApprove={() => handleApprove(item.id)}
              onReject={() => handleReject(item.id)}
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune demande en attente" emptyIcon="account-check-outline"
        emptyMessage="Tous les chauffeurs ont été traités."
        estimatedItemSize={140} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
