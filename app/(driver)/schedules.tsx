import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import { ScheduleService } from '../../src/services/schedule.service';

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const DAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

const TODAY = new Date().getDay(); // 0=Sun

interface Schedule {
  id: string;
  line: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  frequency_minutes?: number;
  is_active: boolean;
}

interface DayGroup {
  day: number;
  schedules: Schedule[];
}

export default function DriverSchedulesScreen() {
  const [groups, setGroups] = useState<DayGroup[]>([]);
  const [lineNames, setLineNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadAll = useCallback(async (refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const [schedRes, lineRes] = await Promise.all([
        ScheduleService.list({ page_size: 200 }),
        apiClient.get(ENDPOINTS.LINES.LIST, { params: { page_size: 200 } }),
      ]);

      const items: Schedule[] = schedRes.results ?? [];
      const linesMap: Record<string, string> = {};
      ((lineRes.data.results ?? lineRes.data) as any[]).forEach((l: any) => {
        linesMap[l.id] = l.code || l.name;
      });
      setLineNames(linesMap);

      // Group by day, sort days starting from today
      const byDay: Record<number, Schedule[]> = {};
      items.forEach((s) => {
        if (!byDay[s.day_of_week]) byDay[s.day_of_week] = [];
        byDay[s.day_of_week].push(s);
      });

      // Sort schedules within each day by departure_time
      Object.values(byDay).forEach((arr) =>
        arr.sort((a, b) => (a.start_time ?? '').localeCompare(b.start_time ?? ''))
      );

      // Reorder days: today first, then upcoming, then past
      const sortedDays = Object.keys(byDay)
        .map(Number)
        .sort((a, b) => {
          const da = (a - TODAY + 7) % 7;
          const db = (b - TODAY + 7) % 7;
          return da - db;
        });

      setGroups(sortedDays.map((day) => ({ day, schedules: byDay[day] })));
    } catch {
      setGroups([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  if (isLoading) {
    return (
      <ScreenContainer>
        <AppBar title="Mes horaires" showBack variant="glass" />
        <View style={{ padding: 16, gap: 10 }}>
          {[0, 1, 2].map((i) => (
            <SkeletonLoader key={i} height={72} borderRadius={12} />
          ))}
        </View>
      </ScreenContainer>
    );
  }

  if (groups.length === 0) {
    return (
      <ScreenContainer>
        <AppBar title="Mes horaires" showBack variant="glass" />
        <EmptyState
          icon="calendar-blank"
          title="Aucun horaire"
          message="Aucun horaire n'a été planifié pour vous. Les horaires sont gérés par l'administrateur — contactez-le pour ajouter des trajets programmés."
        />
      </ScreenContainer>
    );
  }

  const totalActive = groups.reduce(
    (sum, g) => sum + g.schedules.filter((s) => s.is_active).length,
    0
  );

  return (
    <ScreenContainer>
      <AppBar title="Mes horaires" showBack variant="glass" />
      <FlatList
        data={groups}
        keyExtractor={(item) => String(item.day)}
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => loadAll(true)} tintColor="#06B6D4" colors={['#06B6D4']} />}
        ListHeaderComponent={
          <GlassCard style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.1)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name="calendar-clock" size={18} color="#06B6D4" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#F0F8FF', fontWeight: '700', fontSize: 14 }}>
                {groups.reduce((s, g) => s + g.schedules.length, 0)} horaires planifiés
              </Text>
              <Text style={{ color: '#64748b', fontSize: 12, marginTop: 1 }}>
                {totalActive} actifs · {groups.length} jours
              </Text>
            </View>
          </GlassCard>
        }
        renderItem={({ item: group }) => (
          <View style={{ gap: 8 }}>
            {/* Day header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 2 }}>
              <View style={{
                width: 36, height: 36, borderRadius: 10,
                backgroundColor: group.day === TODAY ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.06)',
                borderWidth: 1,
                borderColor: group.day === TODAY ? 'rgba(6,182,212,0.4)' : 'rgba(255,255,255,0.1)',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{
                  color: group.day === TODAY ? '#06B6D4' : '#94A3B8',
                  fontSize: 11, fontWeight: '800',
                }}>
                  {DAYS_SHORT[group.day]}
                </Text>
              </View>
              <Text style={{ color: '#94A3B8', fontWeight: '600', fontSize: 13 }}>
                {DAYS[group.day]}
                {group.day === TODAY && (
                  <Text style={{ color: '#06B6D4', fontSize: 11 }}> · Aujourd'hui</Text>
                )}
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginLeft: 4 }} />
              <Text style={{ color: '#475569', fontSize: 11 }}>
                {group.schedules.length} trajet{group.schedules.length > 1 ? 's' : ''}
              </Text>
            </View>

            {/* Schedule items */}
            {group.schedules.map((s) => (
              <GlassCard key={s.id} style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                {/* Time block */}
                <View style={{ alignItems: 'center', minWidth: 52 }}>
                  <Text style={{ color: '#F0F8FF', fontWeight: '700', fontSize: 15 }}>
                    {(s.start_time ?? '').slice(0, 5)}
                  </Text>
                  <View style={{ width: 1, height: 12, backgroundColor: 'rgba(6,182,212,0.3)', marginVertical: 2 }} />
                  <Text style={{ color: '#64748b', fontSize: 12 }}>
                    {(s.end_time ?? '').slice(0, 5)}
                  </Text>
                </View>

                {/* Divider */}
                <View style={{ width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)' }} />

                {/* Details */}
                <View style={{ flex: 1 }}>
                  {s.line ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <MaterialCommunityIcons name="bus-side" size={13} color="#06B6D4" />
                      <Text style={{ color: '#94A3B8', fontSize: 12 }}>
                        Ligne {lineNames[s.line] ?? s.line.substring(0, 8)}
                      </Text>
                    </View>
                  ) : null}
                  <Text style={{ color: '#475569', fontSize: 11 }}>
                    {getDuration(s.start_time, s.end_time)}
                  </Text>
                </View>

                {/* Status dot */}
                <View style={{
                  width: 8, height: 8, borderRadius: 4,
                  backgroundColor: s.is_active ? '#06B6D4' : '#475569',
                  shadowColor: s.is_active ? '#06B6D4' : 'transparent',
                  shadowOpacity: 0.6, shadowRadius: 4, shadowOffset: { width: 0, height: 0 },
                }} />
              </GlassCard>
            ))}
          </View>
        )}
      />
    </ScreenContainer>
  );
}

function getDuration(departure: string, arrival: string): string {
  if (!departure || !arrival) return '';
  const [dh, dm] = departure.split(':').map(Number);
  const [ah, am] = arrival.split(':').map(Number);
  const mins = (ah * 60 + am) - (dh * 60 + dm);
  if (mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}min` : `${m} min`;
}
