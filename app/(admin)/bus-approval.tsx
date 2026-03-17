import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { BusService } from '../../src/services/bus.service';
import { useAdminStore } from '../../src/stores/admin.store';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Bus } from '../../src/types/bus.types';

export default function BusApprovalScreen() {
  const removeBus = useAdminStore((s) => s.removeBus);
  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Bus>(
    () => BusService.getPending()
  );
  useEffect(() => { initialLoad(); }, []);

  const handleApprove = async (id: string) => { await BusService.approve(id); removeBus(id); refresh(); };
  const handleReject = async (id: string) => { await BusService.reject(id, 'Non conforme'); removeBus(id); refresh(); };

  return (
    <ScreenContainer>
      <AppBar title="Approbation bus" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <GlassCard className="p-4 gap-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl glass-primary items-center justify-center">
                  <MaterialCommunityIcons name="bus" size={20} color="#21c45d" />
                </View>
                <View className="flex-1 gap-1">
                  <Text className="text-text-primary font-semibold">{item.license_plate}</Text>
                  <Text className="text-text-secondary text-xs">{item.model} · {item.capacity} places</Text>
                </View>
                <StatusBadge status="pending" />
              </View>
              <View className="flex-row gap-2">
                <TouchableOpacity onPress={() => handleApprove(item.id)} className="flex-1 bg-primary/15 border border-primary/30 py-2 rounded-lg items-center min-h-[44px] justify-center">
                  <Text className="text-primary text-sm font-semibold">Approuver</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleReject(item.id)} className="flex-1 bg-red-500/10 border border-red-500/30 py-2 rounded-lg items-center min-h-[44px] justify-center">
                  <Text className="text-red-400 text-sm font-semibold">Rejeter</Text>
                </TouchableOpacity>
              </View>
            </GlassCard>
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun bus en attente" emptyIcon="bus-alert"
        estimatedItemSize={130} contentContainerStyle={{ paddingTop: 12 }}
      />
    </ScreenContainer>
  );
}
