import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { BusCard } from '../../src/components/cards/BusCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { BusService } from '../../src/services/bus.service';
import type { Bus } from '../../src/types/bus.types';

export default function DriverBusManagementScreen() {
  const router = useRouter();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = (refreshing = false) => {
    if (!refreshing) setIsLoading(true);
    BusService.getMyBuses()
      .then(setBuses)
      .catch(() => {})
      .finally(() => { setIsLoading(false); setIsRefreshing(false); });
  };

  useEffect(() => { load(); }, []);

  return (
    <ScreenContainer scrollable onRefresh={() => { setIsRefreshing(true); load(true); }} refreshing={isRefreshing}>
      <AppBar title="Mes bus" showBack variant="glass" actions={[{ icon: 'plus', onPress: () => router.push('/(driver)/bus-registration' as never), accessibilityLabel: 'Enregistrer un bus' }]} />
      <View className="px-4 pt-4 gap-3">
        {isLoading
          ? [0, 1, 2].map((i) => <SkeletonLoader key={i} height={100} borderRadius={14} />)
          : buses.length === 0
            ? <EmptyState icon="bus-alert" title="Aucun bus" message="Enregistrez votre premier bus." action={{ label: 'Enregistrer un bus', onPress: () => router.push('/(driver)/bus-registration' as never) }} />
            : buses.map((b) => (
                <BusCard
                  key={b.id}
                  bus={b}
                  onPress={() => router.push(`/(driver)/bus/${b.id}` as never)}
                />
              ))
        }
      </View>
    </ScreenContainer>
  );
}
