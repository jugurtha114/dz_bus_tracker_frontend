import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { NotificationCard } from '../../src/components/cards/NotificationCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { NotificationService } from '../../src/services/notification.service';
import type { Notification } from '../../src/types/notification.types';

export default function DriverNotificationsScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Notification>(
    (page, pageSize) => NotificationService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Notifications" showBack variant="glass" />
      <PaginatedList
        data={data} renderItem={({ item }) => <View className="px-4"><NotificationCard notification={item} /></View>}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune notification" emptyIcon="bell-off-outline" estimatedItemSize={90} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
