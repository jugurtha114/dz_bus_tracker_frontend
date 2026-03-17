import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { ScheduleService } from '../../src/services/schedule.service';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function ScheduleManagementScreen() {
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<any>(
    (page, pageSize) => ScheduleService.list({ page, page_size: pageSize })
  );
  useEffect(() => { initialLoad(); }, []);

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
                <Text className="text-text-primary font-semibold">{item.departure_time} → {item.arrival_time}</Text>
                <Text className="text-text-secondary text-xs">Ligne {item.line}</Text>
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
