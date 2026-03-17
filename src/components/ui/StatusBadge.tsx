import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Status = 'approved' | 'pending' | 'rejected' | 'suspended' | 'active' | 'inactive' | 'maintenance';

const configs: Record<Status, { label: string; bg: string; color: string; icon: string }> = {
  approved:    { label: 'Approuvé',    bg: 'rgba(0,212,170,0.12)',    color: '#00D4AA', icon: 'check-circle' },
  active:      { label: 'Actif',       bg: 'rgba(0,212,170,0.12)',    color: '#00D4AA', icon: 'circle' },
  pending:     { label: 'En attente',  bg: 'rgba(245,158,11,0.12)',   color: '#F59E0B', icon: 'clock-outline' },
  rejected:    { label: 'Rejeté',      bg: 'rgba(239,68,68,0.12)',    color: '#EF4444', icon: 'close-circle' },
  suspended:   { label: 'Suspendu',    bg: 'rgba(100,116,139,0.12)',  color: '#64748b', icon: 'pause-circle' },
  inactive:    { label: 'Inactif',     bg: 'rgba(100,116,139,0.12)',  color: '#64748b', icon: 'circle-outline' },
  maintenance: { label: 'Maintenance', bg: 'rgba(59,130,246,0.12)',   color: '#3B82F6', icon: 'wrench-outline' },
};

interface Props {
  status: Status;
  label?: string;
}

export function StatusBadge({ status, label }: Props) {
  const c = configs[status] ?? configs.inactive;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <MaterialCommunityIcons name={c.icon as never} size={11} color={c.color} />
      <Text style={{ color: c.color, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 }}>{label ?? c.label}</Text>
    </View>
  );
}
