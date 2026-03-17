import React, { useEffect, useCallback } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { TripCard } from '../../src/components/cards/TripCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { TrackingService } from '../../src/services/tracking.service';
import type { Trip } from '../../src/types/trip.types';

export default function ActivityScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Trip>(
    (page, pageSize) => TrackingService.getTrips({ page, page_size: pageSize })
  );

  useEffect(() => { initialLoad(); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Mes trajets" variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => <View className="px-4"><TripCard trip={item} /></View>}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        error={error}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        emptyTitle="Aucun trajet"
        emptyMessage="Vous n'avez pas encore effectué de trajet."
        emptyIcon="bus-clock"
        estimatedItemSize={120}
        contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
