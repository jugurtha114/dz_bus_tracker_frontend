import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { TripCard } from '../../src/components/cards/TripCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { TrackingService } from '../../src/services/tracking.service';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import type { Trip } from '../../src/types/trip.types';

function StatPill({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1, gap: 4 }}>
      <MaterialCommunityIcons name={icon as never} size={18} color="#06B6D4" />
      <Text style={{ color: '#F0F8FF', fontWeight: '800', fontSize: 20 }}>{value}</Text>
      <Text style={{ color: '#64748b', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.6 }}>
        {label}
      </Text>
    </View>
  );
}

export default function DriverTripsScreen() {
  const router = useRouter();
  const [totalCount, setTotalCount] = useState(0);
  const [totalKm, setTotalKm] = useState(0);
  const [totalPassengers, setTotalPassengers] = useState(0);

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } =
    usePagination<Trip>((page, pageSize) =>
      TrackingService.getTrips({ page, page_size: pageSize })
    );

  useEffect(() => {
    initialLoad();
    Promise.allSettled([
      apiClient
        .get(ENDPOINTS.TRACKING.TRIPS, { params: { page_size: 1 } })
        .then(({ data: d }) => setTotalCount(d.count ?? 0)),
      apiClient
        .get(ENDPOINTS.DRIVERS.PERFORMANCE)
        .then(({ data: d }) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const perf: any = Array.isArray(d) ? d[0] : (d?.results?.[0] ?? d);
          setTotalKm(parseFloat(String(perf?.total_distance ?? 0)));
          setTotalPassengers(perf?.total_passengers ?? 0);
        }),
    ]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const header: React.ReactElement | undefined =
    totalCount > 0 ? (
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <GlassCard style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <StatPill icon="bus-clock" label="Trajets" value={String(totalCount)} />
            <View style={{ width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <StatPill
              icon="account-group-outline"
              label="Passagers"
              value={totalPassengers > 0 ? String(totalPassengers) : '--'}
            />
            <View style={{ width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <StatPill
              icon="map-marker-distance"
              label="Kilomètres"
              value={totalKm > 0 ? `${totalKm.toFixed(0)} km` : '--'}
            />
          </View>
        </GlassCard>
      </View>
    ) : undefined;

  return (
    <ScreenContainer>
      <AppBar title="Mes trajets" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16, paddingVertical: 3 }}>
            <TripCard trip={item} onPress={() => router.push(`/(driver)/trip/${item.id}` as never)} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        error={error}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        emptyTitle="Aucun trajet"
        emptyMessage="Vos trajets effectués apparaîtront ici."
        emptyIcon="bus-clock"
        estimatedItemSize={120}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </ScreenContainer>
  );
}
