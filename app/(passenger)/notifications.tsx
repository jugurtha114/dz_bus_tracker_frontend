import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { NotificationCard } from '../../src/components/cards/NotificationCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { useNotificationsStore } from '../../src/stores/notifications.store';
import { NotificationService } from '../../src/services/notification.service';
import { usePagination } from '../../src/hooks/usePagination';
import type { Notification } from '../../src/types/notification.types';

function resolveRoute(notification: Notification): string | null {
  const { notification_type, data } = notification;
  if (notification_type === 'trip_update' && data?.bus_id) return `/(passenger)/bus/tracking/${data.bus_id}`;
  if (notification_type === 'disruption') return '/(passenger)/disruptions';
  if (notification_type === 'reward') return '/(passenger)/rewards';
  if (notification_type === 'waiting_verified') return '/(passenger)/reputation';
  return null;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { markAllRead } = useNotificationsStore();
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Notification>(
    (page, pageSize) => NotificationService.list({ page, page_size: pageSize })
  );

  useEffect(() => { initialLoad(); }, [initialLoad]);

  const handlePress = async (notification: Notification) => {
    // Mark as read
    if (!notification.is_read) {
      NotificationService.markRead(notification.id).catch(() => {});
      useNotificationsStore.getState().markRead(notification.id);
    }
    // Navigate to relevant screen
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
