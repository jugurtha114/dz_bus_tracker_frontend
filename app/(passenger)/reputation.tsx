import React, { useEffect, useState, useCallback } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { InfoRow } from '../../src/components/ui/InfoRow';
import { useGamificationStore } from '../../src/stores/gamification.store';
import { GamificationService } from '../../src/services/gamification.service';

const LEVEL_COLORS: Record<string, string> = {
  bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700', platinum: '#e5e4e2',
};
const LEVEL_ICONS: Record<string, string> = {
  bronze: 'medal-outline', silver: 'medal', gold: 'trophy', platinum: 'star-circle',
};
const LEVEL_MIN_POINTS: Record<string, number> = {
  bronze: 0, silver: 100, gold: 500, platinum: 2000,
};
const LEVEL_MAX_POINTS: Record<string, number> = {
  bronze: 100, silver: 500, gold: 2000, platinum: 10000,
};
const LEVEL_NEXT: Record<string, string> = {
  bronze: 'Argent', silver: 'Or', gold: 'Platine', platinum: '—',
};

export default function ReputationScreen() {
  const { reputation, setReputation } = useGamificationStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback((refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    GamificationService.getMyReputation().then(setReputation).catch(() => {}).finally(() => { if (refreshing) setIsRefreshing(false); });
  }, [setReputation]);

  useEffect(() => { load(); }, [load]);

  const level = reputation?.level ?? 'bronze';
  const color = LEVEL_COLORS[level];
  const icon = LEVEL_ICONS[level] as never;
  const pts = reputation?.points ?? 0;
  const minPts = LEVEL_MIN_POINTS[level];
  const maxPts = LEVEL_MAX_POINTS[level];
  const progress = maxPts > minPts ? Math.min(1, (pts - minPts) / (maxPts - minPts)) : 1;
  const isPlatinum = level === 'platinum';

  return (
    <ScreenContainer scrollable onRefresh={() => load(true)} refreshing={isRefreshing}>
      <AppBar title="Ma réputation" showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        {/* Hero Card */}
        <GlassCard variant="primary" style={{ padding: 20, gap: 16, alignItems: 'center' }}>
          {/* Level badge */}
          <View style={{
            width: 96, height: 96, borderRadius: 48,
            backgroundColor: `${color}18`,
            borderWidth: 3, borderColor: color,
            alignItems: 'center', justifyContent: 'center',
            shadowColor: color, shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 4 },
          }}>
            <MaterialCommunityIcons name={icon} size={44} color={color} />
          </View>

          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ color: '#F0F8FF', fontWeight: '900', fontSize: 26, letterSpacing: -0.5, textTransform: 'capitalize' }}>
              {level}
            </Text>
            <Text style={{ color, fontWeight: '800', fontSize: 32, letterSpacing: -1 }}>
              {pts.toLocaleString()} pts
            </Text>
          </View>

          {/* Progress to next level */}
          <View style={{ width: '100%', gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                {isPlatinum ? 'Niveau maximum' : `Prochain niveau: ${LEVEL_NEXT[level]}`}
              </Text>
              {!isPlatinum && (
                <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '600' }}>
                  {pts}/{maxPts} pts
                </Text>
              )}
            </View>
            <ProgressBar progress={progress} color={color} disableAutoColor />
            {!isPlatinum && (
              <Text style={{ color: '#64748b', fontSize: 11, textAlign: 'center' }}>
                Encore {Math.max(0, maxPts - pts)} pts pour atteindre {LEVEL_NEXT[level]}
              </Text>
            )}
          </View>
        </GlassCard>

        {/* Stats Card */}
        <GlassCard className="px-4 py-2">
          <InfoRow icon="check-decagram" label="Signalements vérifiés" value={String(reputation?.verified_reports ?? 0)} />
          <InfoRow icon="clipboard-list-outline" label="Total signalements" value={String(reputation?.total_reports ?? 0)} />
          <InfoRow icon="percent" label="Taux de précision" value={`${Math.round((reputation?.accuracy_rate ?? 0) * 100)}%`} />
          <InfoRow icon="multiplication" label="Multiplicateur" value={`×${reputation?.multiplier ?? 1}`} />
        </GlassCard>

        {/* Level breakdown */}
        <GlassCard style={{ padding: 16, gap: 10 }}>
          <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>
            Niveaux
          </Text>
          {(['bronze', 'silver', 'gold', 'platinum'] as const).map((lvl) => {
            const lvlColor = LEVEL_COLORS[lvl];
            const isCurrentLevel = lvl === level;
            return (
              <View key={lvl} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{
                  width: 32, height: 32, borderRadius: 10,
                  backgroundColor: isCurrentLevel ? `${lvlColor}20` : 'rgba(255,255,255,0.04)',
                  borderWidth: 1.5, borderColor: isCurrentLevel ? lvlColor : 'rgba(255,255,255,0.08)',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <MaterialCommunityIcons name={LEVEL_ICONS[lvl] as never} size={16} color={isCurrentLevel ? lvlColor : '#334155'} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: isCurrentLevel ? '#F0F8FF' : '#64748b', fontSize: 13, fontWeight: isCurrentLevel ? '700' : '500', textTransform: 'capitalize' }}>
                    {lvl}
                    {isCurrentLevel && <Text style={{ color: lvlColor }}> (actuel)</Text>}
                  </Text>
                  <Text style={{ color: '#334155', fontSize: 10 }}>{LEVEL_MIN_POINTS[lvl].toLocaleString()} pts</Text>
                </View>
              </View>
            );
          })}
        </GlassCard>
      </View>
    </ScreenContainer>
  );
}
