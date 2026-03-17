import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { ServiceDisruption } from '@app-types/disruption.types';

interface Props {
  disruption: ServiceDisruption;
  onPress?: () => void;
  expanded?: boolean;
}

export function DisruptionCard({ disruption, onPress, expanded = false }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4 gap-3 border border-amber-500/20">
        <View className="flex-row items-start gap-3">
          <View className="w-10 h-10 rounded-xl bg-amber-500/15 items-center justify-center flex-shrink-0">
            <MaterialCommunityIcons name="alert" size={18} color="#f59e0b" />
          </View>
          <View className="flex-1 gap-1">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="text-text-primary font-semibold text-sm flex-1" numberOfLines={expanded ? undefined : 1}>{disruption.title}</Text>
              <MaterialCommunityIcons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color="#64748b" />
            </View>
            <Text className="text-text-secondary text-xs" numberOfLines={expanded ? undefined : 2}>{disruption.description}</Text>
            <View className="flex-row items-center gap-2 mt-1">
              <View className="bg-amber-500/15 px-2 py-0.5 rounded-full">
                <Text className="text-amber-400 text-xs font-semibold capitalize">{(disruption.type ?? '').replace('_', ' ')}</Text>
              </View>
              {(disruption.affected_lines?.length ?? 0) > 0 && (
                <Text className="text-text-muted text-xs">{disruption.affected_lines.length} ligne{disruption.affected_lines.length > 1 ? 's' : ''} affectée{disruption.affected_lines.length > 1 ? 's' : ''}</Text>
              )}
            </View>
            {expanded && (
              <View className="mt-2 gap-1">
                {disruption.starts_at && (
                  <Text className="text-text-muted text-xs">Début : {new Date(disruption.starts_at).toLocaleDateString('fr-DZ')}</Text>
                )}
                {disruption.ends_at && (
                  <Text className="text-text-muted text-xs">Fin prévue : {new Date(disruption.ends_at).toLocaleDateString('fr-DZ')}</Text>
                )}
                {(disruption.affected_lines?.length ?? 0) > 0 && (
                  <Text className="text-text-muted text-xs">Lignes : {disruption.affected_lines.join(', ')}</Text>
                )}
              </View>
            )}
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
