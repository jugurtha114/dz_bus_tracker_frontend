import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { RatingStars } from '../../src/components/ui/RatingStars';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

interface Rating { id: string; rating: number; comment?: string; created_at: string; }

export default function DriverRatingsScreen() {
  const [driverId, setDriverId] = useState<string | null>(null);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);

  // distribution [1-5] counts
  const [distribution, setDistribution] = useState<number[]>([0, 0, 0, 0, 0]);

  useEffect(() => {
    apiClient.get(ENDPOINTS.DRIVERS.MY_PROFILE).then((r) => {
      const id = r.data?.id;
      if (!id) return;
      setDriverId(id);
      setAverageRating(parseFloat(r.data?.rating ?? 0));
      return apiClient.get(ENDPOINTS.DRIVERS.RATINGS(id), { params: { page_size: 500 } });
    }).then((r) => {
      if (!r) return;
      const items: Rating[] = r.data?.results ?? r.data ?? [];
      setTotalCount(r.data?.count ?? items.length);
      const dist = [0, 0, 0, 0, 0];
      items.forEach((item) => {
        const idx = Math.round(item.rating) - 1;
        if (idx >= 0 && idx < 5) dist[idx]++;
      });
      setDistribution(dist);
    }).catch(() => {});
  }, []);

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Rating>(
    (page, pageSize) => driverId
      ? apiClient.get(ENDPOINTS.DRIVERS.RATINGS(driverId), { params: { page, page_size: pageSize } })
          .then((r) => ({ results: r.data?.results ?? r.data ?? [], count: r.data?.count ?? 0, next: r.data?.next ?? null, previous: r.data?.previous ?? null }))
      : Promise.resolve({ results: [], count: 0, next: null, previous: null })
  );

  useEffect(() => { if (driverId) initialLoad(); }, [driverId, initialLoad]);

  const maxDist = Math.max(...distribution, 1);

  return (
    <ScreenContainer>
      <AppBar title="Avis passagers" showBack variant="glass" />

      <PaginatedList
        data={data}
        keyExtractor={(item) => item.id}
        isLoading={isLoading || !driverId}
        error={error}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        emptyTitle="Aucun avis"
        emptyIcon="star-off-outline"
        emptyMessage="Vous n'avez pas encore d'avis passagers."
        estimatedItemSize={100}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListHeaderComponent={
          totalCount > 0 ? (
            <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, gap: 12 }}>
              {/* Summary */}
              <GlassCard style={{ padding: 16, gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                  {/* Big rating number */}
                  <View style={{ alignItems: 'center', gap: 4 }}>
                    <Text style={{ color: '#F0F8FF', fontSize: 48, fontWeight: '900', lineHeight: 52, letterSpacing: -1 }}>
                      {averageRating.toFixed(1)}
                    </Text>
                    <RatingStars value={averageRating} size={16} readonly />
                    <Text style={{ color: '#64748b', fontSize: 11 }}>{totalCount} avis</Text>
                  </View>

                  {/* Distribution bars */}
                  <View style={{ flex: 1, gap: 4 }}>
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = distribution[star - 1];
                      const pct = count / maxDist;
                      return (
                        <View key={star} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={{ color: '#64748b', fontSize: 10, fontWeight: '600', width: 8 }}>{star}</Text>
                          <MaterialCommunityIcons name="star" size={10} color="#f59e0b" />
                          <View style={{ flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                            <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: '#f59e0b', borderRadius: 3 }} />
                          </View>
                          <Text style={{ color: '#64748b', fontSize: 10, width: 16, textAlign: 'right' }}>{count}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </GlassCard>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16, paddingVertical: 3 }}>
            <GlassCard style={{ padding: 14, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <RatingStars value={item.rating} size={16} readonly />
                <Text style={{ color: '#475569', fontSize: 11 }}>
                  {new Date(item.created_at).toLocaleDateString('fr-DZ')}
                </Text>
              </View>
              {item.comment && (
                <Text style={{ color: '#94A3B8', fontSize: 13, lineHeight: 18 }}>{item.comment}</Text>
              )}
            </GlassCard>
          </View>
        )}
      />
    </ScreenContainer>
  );
}
