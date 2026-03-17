import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { Line } from '@app-types/line.types';

interface Props {
  line: Line;
  onPress?: () => void;
}

export function LineCard({ line, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4">
        <View className="flex-row items-center gap-3">
          <View
            className="w-10 h-10 rounded-xl items-center justify-center"
            style={{ backgroundColor: `${line.color}20`, borderWidth: 1, borderColor: `${line.color}40` }}
          >
            <Text className="font-black text-sm" style={{ color: line.color }}>{line.code}</Text>
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-text-primary font-semibold text-sm" numberOfLines={1}>{line.name}</Text>
            <Text className="text-text-secondary text-xs">{line.stops_count} arrêts</Text>
          </View>
          {!line.is_active && (
            <View className="bg-slate-500/20 px-2 py-0.5 rounded-full">
              <Text className="text-slate-400 text-xs">Inactif</Text>
            </View>
          )}
          <MaterialCommunityIcons name="chevron-right" size={18} color="#64748b" />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
