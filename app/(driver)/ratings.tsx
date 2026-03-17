import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { RatingStars } from '../../src/components/ui/RatingStars';
import { EmptyState } from '../../src/components/ui/EmptyState';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

interface Rating { id: string; rating: number; comment?: string; created_at: string; }

export default function DriverRatingsScreen() {
  const [ratings, setRatings] = useState<Rating[]>([]);
  useEffect(() => {
    // First fetch the driver's own profile to get their ID, then fetch ratings
    apiClient.get(ENDPOINTS.DRIVERS.MY_PROFILE)
      .then((profile) => {
        const driverId = profile.data?.id;
        if (!driverId) return;
        return apiClient.get(ENDPOINTS.DRIVERS.RATINGS(driverId));
      })
      .then((r) => { if (r) setRatings(r.data?.results ?? r.data ?? []); })
      .catch(() => {});
  }, []);

  return (
    <ScreenContainer>
      <AppBar title="Avis passagers" showBack variant="glass" />
      {ratings.length === 0
        ? <EmptyState icon="star-off-outline" title="Aucun avis" message="Vous n'avez pas encore d'avis." />
        : (
          <FlatList
            data={ratings}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, gap: 12 }}
            renderItem={({ item }) => (
              <GlassCard className="p-4 gap-2">
                <RatingStars value={item.rating} size={16} readonly />
                {item.comment && <Text className="text-text-secondary text-sm">{item.comment}</Text>}
                <Text className="text-text-muted text-xs">{new Date(item.created_at).toLocaleDateString('fr-DZ')}</Text>
              </GlassCard>
            )}
          />
        )
      }
    </ScreenContainer>
  );
}
