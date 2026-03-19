import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { NotificationCard } from '../../src/components/cards/NotificationCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { NotificationService } from '../../src/services/notification.service';
import { useNotificationsStore } from '../../src/stores/notifications.store';
import type { Notification } from '../../src/types/notification.types';

function resolveRoute(notification: Notification): string | null {
  const { notification_type, data } = notification;
  if (notification_type === 'driver_approved' || notification_type === 'driver_rejected') return '/(driver)/';
  if (notification_type === 'bus_approved' || notification_type === 'bus_rejected') return '/(driver)/bus-management';
  if (notification_type === 'trip_update' && data?.trip_id) return `/(driver)/trip/${data.trip_id}`;
  return null;
}

export default function DriverNotificationsScreen() {
  const router = useRouter();
  const { markAllRead } = useNotificationsStore();

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Notification>(
    (page, pageSize) => NotificationService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, [initialLoad]);

  const handlePress = async (notification: Notification) => {
    if (!notification.is_read) {
      NotificationService.markRead(notification.id).catch(() => {});
      useNotificationsStore.getState().markRead(notification.id);
    }
    const route = resolveRoute(notification);
    if (route) router.push(route as never);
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
            <NotificationCard notification={item} onPress={() => handlePress(item)} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune notification" emptyIcon="bell-off-outline"
        estimatedItemSize={90} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
