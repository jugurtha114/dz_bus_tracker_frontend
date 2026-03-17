import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { useGamificationStore } from '../../src/stores/gamification.store';
import { GamificationService } from '../../src/services/gamification.service';

const rankColors = ['#ffd700', '#c0c0c0', '#cd7f32'];

export default function LeaderboardScreen() {
  const { leaderboard, setLeaderboard } = useGamificationStore();
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    GamificationService.getLeaderboard().then(setLeaderboard).catch(() => {}).finally(() => setIsLoading(false));
  }, []);

  return (
    <ScreenContainer>
      <AppBar title="Classement" showBack variant="glass" />
      <FlatList
        data={leaderboard}
        keyExtractor={(item) => String(item.rank)}
        contentContainerStyle={{ padding: 16, gap: 8, flexGrow: 1 }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="trophy-outline" title="Aucun classement" message="Aucun classement disponible" /> : null}
        renderItem={({ item }) => (
          <GlassCard className={`p-4 flex-row items-center gap-3 ${item.rank <= 3 ? 'border border-primary/20' : ''}`}>
            <View className="w-8 items-center">
              {item.rank <= 3
                ? <MaterialCommunityIcons name="trophy" size={20} color={rankColors[item.rank - 1]} />
                : <Text className="text-text-secondary font-bold">{item.rank}</Text>
              }
            </View>
            <Avatar name={item.user_name} uri={item.avatar} size="sm" />
            <View className="flex-1">
              <Text className="text-text-primary font-semibold text-sm">{item.user_name}</Text>
              <Text className="text-text-secondary text-xs capitalize">{item.level}</Text>
            </View>
            <Text className="text-primary font-bold">{item.points} pts</Text>
          </GlassCard>
        )}
      />
    </ScreenContainer>
  );
}
