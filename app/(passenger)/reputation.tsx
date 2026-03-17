import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { InfoRow } from '../../src/components/ui/InfoRow';
import { useGamificationStore } from '../../src/stores/gamification.store';
import { GamificationService } from '../../src/services/gamification.service';

export default function ReputationScreen() {
  const { reputation, setReputation } = useGamificationStore();
  useEffect(() => { GamificationService.getMyReputation().then(setReputation).catch(() => {}); }, []);

  const levelColors: Record<string, string> = { bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700', platinum: '#e5e4e2' };
  const level = reputation?.level ?? 'bronze';
  const color = levelColors[level];

  return (
    <ScreenContainer scrollable>
      <AppBar title="Ma réputation" showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard variant="primary" className="p-5 items-center gap-4">
          <View className="w-24 h-24 rounded-full items-center justify-center" style={{ backgroundColor: `${color}15`, borderWidth: 3, borderColor: color }}>
            <MaterialCommunityIcons name="trophy" size={40} color={color} />
          </View>
          <View className="items-center gap-1">
            <Text className="text-text-primary font-black text-2xl capitalize">{level}</Text>
            <Text className="font-bold text-3xl" style={{ color }}>{reputation?.points ?? 0} pts</Text>
          </View>
          <View className="w-full gap-1.5">
            <ProgressBar progress={0.6} color={color} />
            <Text className="text-text-muted text-xs text-center">Prochain niveau</Text>
          </View>
        </GlassCard>
        <GlassCard className="px-4 py-2">
          <InfoRow icon="check-decagram" label="Signalements vérifiés" value={String(reputation?.verified_reports ?? 0)} />
          <InfoRow icon="clipboard-list-outline" label="Total signalements" value={String(reputation?.total_reports ?? 0)} />
          <InfoRow icon="percent" label="Taux de précision" value={`${Math.round((reputation?.accuracy_rate ?? 0) * 100)}%`} />
          <InfoRow icon="multiplication" label="Multiplicateur" value={`×${reputation?.multiplier ?? 1}`} />
        </GlassCard>
      </View>
    </ScreenContainer>
  );
}
