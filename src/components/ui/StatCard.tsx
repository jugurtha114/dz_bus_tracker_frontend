import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';

interface Props {
  icon: string;
  label: string;
  value: string | number;
  iconColor?: string;
  trend?: { value: number; positive: boolean };
  className?: string;
}

export function StatCard({ icon, label, value, iconColor = '#00D4AA', trend, className }: Props) {
  return (
    <GlassCard variant="card" className={`p-4 flex-1 ${className ?? ''}`}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0,212,170,0.10)', borderWidth: 1, borderColor: 'rgba(0,212,170,0.20)', alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name={icon as never} size={20} color={iconColor} />
        </View>
        {trend && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: trend.positive ? 'rgba(0,212,170,0.12)' : 'rgba(239,68,68,0.12)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>
            <MaterialCommunityIcons name={trend.positive ? 'trending-up' : 'trending-down'} size={12} color={trend.positive ? '#00D4AA' : '#EF4444'} />
            <Text style={{ fontSize: 10, fontWeight: '700', color: trend.positive ? '#00D4AA' : '#EF4444' }}>{trend.value}%</Text>
          </View>
        )}
      </View>
      <Text style={{ color: '#F0F8FF', fontSize: 24, fontWeight: '800', marginTop: 12, letterSpacing: -0.5 }}>{value}</Text>
      <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '600', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</Text>
    </GlassCard>
  );
}
