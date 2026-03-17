import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { ScheduleService } from '../../src/services/schedule.service';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function ScheduleManagementScreen() {
  const [lineNames, setLineNames] = useState<Record<string, string>>({});
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<any>(
    (page, pageSize) => ScheduleService.list({ page, page_size: pageSize })
  );

  useEffect(() => {
    initialLoad();
    // Pre-fetch all lines to resolve UUIDs to codes
    apiClient.get(`${ENDPOINTS.LINES.LIST}?page_size=200`).then(({ data: res }) => {
      const map: Record<string, string> = {};
      (res.results ?? res ?? []).forEach((l: { id: string; code: string; name: string }) => {
        map[l.id] = l.code || l.name;
      });
      setLineNames(map);
    }).catch(() => {});
  }, []);

  return (
    <ScreenContainer>
      <AppBar title="Gestion des horaires" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <GlassCard className="p-4 flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-xl glass-primary items-center justify-center">
                <Text className="text-primary text-xs font-bold">{DAYS[item.day_of_week]}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-text-primary font-semibold">{item.start_time} → {item.end_time}</Text>
                <Text className="text-text-secondary text-xs">
                  Ligne {lineNames[item.line] ?? item.line?.substring(0, 8)}
                  {item.frequency_minutes ? ` · ${item.frequency_minutes} min` : ''}
                </Text>
              </View>
              <View className={`w-2 h-2 rounded-full ${item.is_active ? 'bg-green-400' : 'bg-slate-400'}`} />
            </GlassCard>
          </View>
        )}
        keyExtractor={(item) => item.id} isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun horaire" emptyIcon="calendar-blank" estimatedItemSize={72} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
