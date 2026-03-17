import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { GamificationService } from '../../src/services/gamification.service';
import type { LeaderboardEntry } from '../../src/types/gamification.types';

export default function GamificationManagementScreen() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  useEffect(() => { GamificationService.getLeaderboard().then(setLeaderboard).catch(() => {}); }, []);

  return (
    <SafeAreaView className="flex-1 bg-background-dark" edges={['top']}>
      <AppBar title="Gamification" showBack variant="glass" />
      <FlatList
        data={leaderboard.slice(0, 10)}
        keyExtractor={(item) => String(item.rank)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View className="gap-4 mb-2">
            <SectionHeader title="Top 10 passagers" />
          </View>
        }
        renderItem={({ item }) => (
          <GlassCard className="p-4 flex-row items-center gap-3">
            <Text className="text-text-secondary font-bold w-6 text-center">{item.rank}</Text>
            <View className="flex-1">
              <Text className="text-text-primary font-semibold text-sm">{item.user_name}</Text>
              <Text className="text-text-muted text-xs capitalize">{item.level} · {item.reports_count} signalements</Text>
            </View>
            <Text className="text-primary font-bold">{item.points} pts</Text>
          </GlassCard>
        )}
      />
    </SafeAreaView>
  );
}
