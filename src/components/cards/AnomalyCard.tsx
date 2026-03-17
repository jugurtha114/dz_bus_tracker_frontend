import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { Anomaly, AnomalySeverity } from '@app-types/tracking.types';

interface Props {
  anomaly: Anomaly;
  onResolve?: () => void;
  onPress?: () => void;
}

const severityConfig: Record<AnomalySeverity, { color: string; bg: string; label: string }> = {
  low: { color: 'text-blue-400', bg: 'bg-blue-500/15', label: 'Faible' },
  medium: { color: 'text-amber-400', bg: 'bg-amber-500/15', label: 'Moyen' },
  high: { color: 'text-orange-400', bg: 'bg-orange-500/15', label: 'Élevé' },
  critical: { color: 'text-red-400', bg: 'bg-red-500/15', label: 'Critique' },
};

export function AnomalyCard({ anomaly, onResolve, onPress }: Props) {
  const config = severityConfig[anomaly.severity];
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4 gap-3">
        <View className="flex-row items-start justify-between gap-2">
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <View className={`px-2 py-0.5 rounded-full ${config.bg}`}>
                <Text className={`text-xs font-bold ${config.color}`}>{config.label}</Text>
              </View>
              <Text className="text-text-secondary text-xs capitalize">{anomaly.type.replace('_', ' ')}</Text>
            </View>
            <Text className="text-text-primary font-semibold text-sm" numberOfLines={2}>{anomaly.description}</Text>
          </View>
          {anomaly.status !== 'resolved' && onResolve && (
            <TouchableOpacity
              onPress={onResolve}
              className="glass-primary px-3 py-1.5 rounded-lg min-h-[44px] justify-center"
              accessibilityLabel="Résoudre"
            >
              <Text className="text-primary text-xs font-semibold">Résoudre</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text className="text-text-muted text-xs">
          {new Date(anomaly.created_at).toLocaleDateString('fr-DZ')}
        </Text>
      </GlassCard>
    </TouchableOpacity>
  );
}
