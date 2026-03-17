import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { UserService } from '../../src/services/user.service';
import type { User } from '../../src/types/user.types';

export default function UserManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<User>(
    (page, pageSize) => UserService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Gestion des utilisateurs" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <GlassCard className="p-4 flex-row items-center gap-3">
              <Avatar name={`${item.first_name} ${item.last_name}`} uri={item.avatar} size="sm" />
              <View className="flex-1 gap-1">
                <Text className="text-text-primary font-semibold text-sm">{item.first_name} {item.last_name}</Text>
                <Text className="text-text-secondary text-xs">{item.email}</Text>
              </View>
              <View className="items-end gap-1">
                <StatusBadge status={item.status as 'active' | 'inactive' | 'suspended'} />
                <Text className="text-text-muted text-xs capitalize">{item.role}</Text>
              </View>
            </GlassCard>
          </View>
        )}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun utilisateur" emptyIcon="account-group" estimatedItemSize={80} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
