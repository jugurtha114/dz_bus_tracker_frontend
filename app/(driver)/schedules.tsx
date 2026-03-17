import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ScheduleService } from '../../src/services/schedule.service';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function DriverSchedulesScreen() {
  const [schedules, setSchedules] = useState<any[]>([]);
  useEffect(() => { ScheduleService.list().then((r) => setSchedules(r.results)).catch(() => {}); }, []);

  return (
    <ScreenContainer>
      <AppBar title="Mes horaires" showBack variant="glass" />
      {schedules.length === 0
        ? <EmptyState icon="calendar-blank" title="Aucun horaire" message="Pas d'horaires planifiés." />
        : (
          <FlatList
            data={schedules}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, gap: 10 }}
            renderItem={({ item }) => (
              <GlassCard className="p-4 flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl glass-primary items-center justify-center">
                  <Text className="text-primary text-xs font-bold">{DAYS[item.day_of_week]}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-text-primary font-semibold">{item.departure_time} → {item.arrival_time}</Text>
                </View>
                <View className={`w-2 h-2 rounded-full ${item.is_active ? 'bg-green-400' : 'bg-slate-400'}`} />
              </GlassCard>
            )}
          />
        )
      }
    </ScreenContainer>
  );
}
