import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { NotificationCard } from '../../src/components/cards/NotificationCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { SecondaryButton } from '../../src/components/ui/SecondaryButton';
import { useNotificationsStore } from '../../src/stores/notifications.store';
import { NotificationService } from '../../src/services/notification.service';
import { usePagination } from '../../src/hooks/usePagination';
import type { Notification } from '../../src/types/notification.types';

export default function NotificationsScreen() {
  const { markAllRead } = useNotificationsStore();
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Notification>(
    (page, pageSize) => NotificationService.list({ page, page_size: pageSize })
  );

  useEffect(() => { initialLoad(); }, []);

  const handleMarkRead = async (id: string) => {
    await NotificationService.markRead(id);
    useNotificationsStore.getState().markRead(id);
  };

  const handleMarkAllRead = async () => {
    await NotificationService.markAllRead();
    markAllRead();
  };

  return (
    <ScreenContainer>
      <AppBar
        title="Notifications"
        showBack
        variant="glass"
        actions={[{ icon: 'check-all', onPress: handleMarkAllRead, accessibilityLabel: 'Tout marquer comme lu' }]}
      />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <NotificationCard notification={item} onPress={() => handleMarkRead(item.id)} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        error={error}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        emptyTitle="Aucune notification"
        emptyIcon="bell-off-outline"
        estimatedItemSize={90}
        contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
