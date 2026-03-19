import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { useGamificationStore } from '../../src/stores/gamification.store';
import { GamificationService } from '../../src/services/gamification.service';
import type { LeaderboardEntry } from '../../src/types/gamification.types';

type Period = 'weekly' | 'monthly' | 'all_time';
const PERIOD_OPTIONS: { key: Period; label: string }[] = [
  { key: 'weekly', label: 'Semaine' },
  { key: 'monthly', label: 'Mois' },
  { key: 'all_time', label: 'Tout' },
];

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];
const PODIUM_HEIGHTS = [96, 76, 60];

const LEVEL_COLORS: Record<string, string> = {
  bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700', platinum: '#e5e4e2',
};

function PodiumBlock({ entry, pos }: { entry: LeaderboardEntry; pos: 0 | 1 | 2 }) {
  const color = RANK_COLORS[pos];
  const podiumH = PODIUM_HEIGHTS[pos];
  const isFirst = pos === 0;
  const avatarSize = isFirst ? 'lg' : 'md' as any;
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <View style={{
        borderRadius: isFirst ? 32 : 26,
        borderWidth: 2.5, borderColor: color,
        shadowColor: color, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
        marginBottom: 6, overflow: 'hidden',
      }}>
        <Avatar name={entry.user_name} uri={entry.avatar} size={avatarSize} />
      </View>
      <Text style={{ color: '#F0F8FF', fontSize: isFirst ? 12 : 11, fontWeight: '700', textAlign: 'center', maxWidth: 72 }} numberOfLines={1}>
        {entry.user_name.split(' ')[0]}
      </Text>
      <Text style={{ color, fontSize: 11, fontWeight: '800', marginBottom: 4 }}>{entry.points} pts</Text>
      {/* Podium pillar */}
      <View style={{
        width: '80%', height: podiumH,
        backgroundColor: `${color}12`,
        borderTopWidth: 2, borderLeftWidth: 1, borderRightWidth: 1,
        borderColor: color,
        borderTopLeftRadius: 6, borderTopRightRadius: 6,
        alignItems: 'center', paddingTop: 8,
      }}>
        <Text style={{ color, fontSize: isFirst ? 20 : 16, fontWeight: '900' }}>#{entry.rank}</Text>
      </View>
    </View>
  );
}

export default function LeaderboardScreen() {
  const { leaderboard, setLeaderboard } = useGamificationStore();
  const [isLoading, setIsLoading] = useState(leaderboard.length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>('weekly');

  const load = async (refreshing = false, p: Period = period) => {
    if (refreshing) setIsRefreshing(true);
    setError(null);
    try {
      const data = await GamificationService.getLeaderboard(p);
      setLeaderboard(data);
    } catch {
      setError('Impossible de charger le classement. Tirez vers le bas pour réessayer.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handlePeriodChange = (p: Period) => {
    setPeriod(p);
    setIsLoading(true);
    load(false, p);
  };

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  const renderHeader = () => {
    if (top3.length < 3) return null;
    return (
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, gap: 14 }}>
        <GlassCard style={{ padding: 16, paddingBottom: 0 }}>
          <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, textAlign: 'center', marginBottom: 14 }}>
            Top 3
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4 }}>
            {top3[1] && <PodiumBlock entry={top3[1]} pos={1} />}
            {top3[0] && <PodiumBlock entry={top3[0]} pos={0} />}
            {top3[2] && <PodiumBlock entry={top3[2]} pos={2} />}
          </View>
        </GlassCard>
        {rest.length > 0 && (
          <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: 2 }}>
            Classement général
          </Text>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <AppBar title="Classement" showBack variant="glass" />
        <View style={{ padding: 16, gap: 10 }}>
          {[0,1,2,3,4].map((i) => <SkeletonLoader key={i} height={64} borderRadius={12} />)}
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <AppBar title="Classement" showBack variant="glass" />

      {/* Period filter */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}>
        {PERIOD_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            onPress={() => handlePeriodChange(opt.key)}
            style={{
              flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
              backgroundColor: period === opt.key ? '#06B6D4' : 'rgba(6,15,30,0.8)',
              borderWidth: 1, borderColor: period === opt.key ? '#06B6D4' : 'rgba(6,182,212,0.2)',
            }}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <Text style={{ color: period === opt.key ? '#030D1A' : '#64748b', fontSize: 12, fontWeight: '700' }}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={rest}
        keyExtractor={(item) => String(item.user_id ?? item.rank)}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          error ? (
            <View style={{ padding: 24, alignItems: 'center', gap: 8 }}>
              <MaterialCommunityIcons name="wifi-off" size={32} color="#64748b" />
              <Text style={{ color: '#64748b', fontSize: 13, textAlign: 'center' }}>{error}</Text>
            </View>
          ) : top3.length === 0 ? (
            <EmptyState icon="trophy-outline" title="Aucun classement" message="Aucun classement disponible" />
          ) : null
        }
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => load(true, period)} tintColor="#06B6D4" />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16, paddingVertical: 3 }}>
            <GlassCard style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 32, alignItems: 'center' }}>
                <Text style={{ color: '#94A3B8', fontWeight: '700', fontSize: 15 }}>{item.rank}</Text>
              </View>

              <Avatar name={item.user_name} uri={item.avatar} size="sm" />

              <View style={{ flex: 1 }}>
                <Text style={{ color: '#F0F8FF', fontWeight: '600', fontSize: 13 }} numberOfLines={1}>
                  {item.user_name}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <View style={{
                    width: 8, height: 8, borderRadius: 4,
                    backgroundColor: LEVEL_COLORS[item.level as string] ?? '#64748b',
                  }} />
                  <Text style={{ color: '#64748b', fontSize: 11, textTransform: 'capitalize' }}>{item.level}</Text>
                </View>
              </View>

              <Text style={{ color: '#06B6D4', fontWeight: '800', fontSize: 14 }}>{item.points} pts</Text>
            </GlassCard>
          </View>
        )}
      />
    </ScreenContainer>
  );
}
