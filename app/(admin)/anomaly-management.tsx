import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { AnomalyCard } from '../../src/components/cards/AnomalyCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { AnomalyService } from '../../src/services/anomaly.service';
import type { Anomaly, AnomalyStatus } from '../../src/types/tracking.types';

const C = {
  primary: '#06B6D4',
  muted: '#64748b',
  border: 'rgba(6,182,212,0.18)',
};

type TabFilter = 'open' | 'resolved' | 'all';
const TABS: { key: TabFilter; label: string }[] = [
  { key: 'open', label: 'Ouvertes' },
  { key: 'resolved', label: 'Résolues' },
  { key: 'all', label: 'Toutes' },
];

export default function AnomalyManagementScreen() {
  const [activeTab, setActiveTab] = useState<TabFilter>('open');

  const fetchFn = useCallback(
    (page: number, pageSize: number) =>
      AnomalyService.list({
        page,
        page_size: pageSize,
        ...(activeTab !== 'all' ? { status: activeTab as AnomalyStatus } : {}),
      }),
    [activeTab]
  );

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } =
    usePagination<Anomaly>(fetchFn);

  useEffect(() => { initialLoad(); }, [activeTab, initialLoad]);

  const handleResolve = (id: string) => {
    Alert.alert(
      'Résoudre l\'anomalie',
      'Marquer cette anomalie comme résolue ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Résoudre',
          onPress: async () => {
            try {
              await AnomalyService.resolve(id);
              refresh();
            } catch {
              Alert.alert('Erreur', 'Impossible de résoudre cette anomalie.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <AppBar title="Anomalies" showBack variant="glass" />

      {/* Filter tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ maxHeight: 48, flexShrink: 0 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8, flexDirection: 'row' }}
      >
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            hitSlop={{ top: 5, bottom: 5, left: 0, right: 0 }}
            style={{
              paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
              backgroundColor: activeTab === tab.key ? C.primary : 'rgba(13,31,53,0.70)',
              borderWidth: 1,
              borderColor: activeTab === tab.key ? C.primary : C.border,
            }}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
          >
            <Text style={{ color: activeTab === tab.key ? '#030D1A' : C.muted, fontWeight: '700', fontSize: 13 }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <AnomalyCard
              anomaly={item}
              onResolve={item.status === 'open' ? () => handleResolve(item.id) : undefined}
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        error={error}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        emptyTitle={activeTab === 'open' ? 'Aucune anomalie ouverte' : activeTab === 'resolved' ? 'Aucune anomalie résolue' : 'Aucune anomalie'}
        emptyIcon={activeTab === 'resolved' ? 'check-circle-outline' : 'alert-circle-outline'}
        estimatedItemSize={120}
        contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
