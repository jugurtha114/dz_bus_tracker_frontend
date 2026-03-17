import React, { useCallback } from 'react';
import { View, RefreshControl } from 'react-native';
import { FlashList, ListRenderItem } from '@shopify/flash-list';
import { EmptyState } from '@ui/EmptyState';
import { ErrorState } from '@ui/ErrorState';
import { CardSkeleton } from '@ui/SkeletonLoader';

interface Props<T> {
  data: T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T, index: number) => string;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyIcon?: string;
  emptyAction?: { label: string; onPress: () => void };
  estimatedItemSize?: number;
  ListHeaderComponent?: React.ReactElement;
  contentContainerStyle?: object;
}

export function PaginatedList<T>({
  data,
  renderItem,
  keyExtractor,
  isLoading,
  error,
  onRetry,
  hasMore,
  onLoadMore,
  onRefresh,
  isRefreshing,
  emptyTitle = 'Aucun résultat',
  emptyMessage,
  emptyIcon,
  emptyAction,
  estimatedItemSize = 80,
  ListHeaderComponent,
  contentContainerStyle,
}: Props<T>) {
  const handleEndReached = useCallback(() => {
    if (hasMore && onLoadMore && !isLoading) onLoadMore();
  }, [hasMore, onLoadMore, isLoading]);

  if (isLoading && data.length === 0) {
    return (
      <View className="gap-3 px-4">
        {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}
      </View>
    );
  }

  if (error && data.length === 0) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!isLoading && data.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} icon={emptyIcon} action={emptyAction} />;
  }

  return (
    <FlashList
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      estimatedItemSize={estimatedItemSize}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      ListHeaderComponent={ListHeaderComponent}
      contentContainerStyle={{ paddingBottom: 24, ...contentContainerStyle }}
      refreshControl={
        onRefresh
          ? <RefreshControl refreshing={isRefreshing ?? false} onRefresh={onRefresh} tintColor="#21c45d" />
          : undefined
      }
      ItemSeparatorComponent={() => <View className="h-2" />}
    />
  );
}
