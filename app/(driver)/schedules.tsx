import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import { ScheduleService } from '../../src/services/schedule.service';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function DriverSchedulesScreen() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [lineNames, setLineNames] = useState<Record<string, string>>({});

  useEffect(() => {
    ScheduleService.list().then((r) => setSchedules(r.results ?? [])).catch(() => {});
    apiClient.get(`${ENDPOINTS.LINES.LIST}?page_size=200`).then(({ data }) => {
      const map: Record<string, string> = {};
      ((data.results ?? data) as any[]).forEach((l: any) => { map[l.id] = l.code || l.name; });
      setLineNames(map);
    }).catch(() => {});
  }, []);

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
                  <Text className="text-primary text-xs font-bold">{DAYS[item.day_of_week] ?? '--'}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-text-primary font-semibold">{item.start_time} → {item.end_time}</Text>
                  {item.line && (
                    <Text className="text-text-secondary text-xs mt-0.5">
                      Ligne {lineNames[item.line] ?? item.line.substring(0, 8)}
                      {item.frequency_minutes ? ` · ${item.frequency_minutes} min` : ''}
                    </Text>
                  )}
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
