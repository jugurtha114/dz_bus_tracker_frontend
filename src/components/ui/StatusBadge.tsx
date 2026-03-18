import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Status = 'approved' | 'pending' | 'pending_approval' | 'rejected' | 'suspended' | 'active' | 'inactive' | 'maintenance' | 'completed' | 'cancelled';

const configs: Record<Status, { label: string; bg: string; color: string; icon: string }> = {
  approved:         { label: 'Approuvé',         bg: 'rgba(6,182,212,0.12)',   color: '#06B6D4', icon: 'check-circle' },
  active:           { label: 'Actif',             bg: 'rgba(6,182,212,0.12)',   color: '#06B6D4', icon: 'circle' },
  pending:          { label: 'En attente',         bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', icon: 'clock-outline' },
  pending_approval: { label: 'En attente d\'appro.', bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', icon: 'clock-alert-outline' },
  rejected:         { label: 'Rejeté',            bg: 'rgba(239,68,68,0.12)',   color: '#EF4444', icon: 'close-circle' },
  suspended:        { label: 'Suspendu',           bg: 'rgba(100,116,139,0.12)',color: '#64748b', icon: 'pause-circle' },
  inactive:         { label: 'Inactif',            bg: 'rgba(100,116,139,0.12)',color: '#64748b', icon: 'circle-outline' },
  maintenance:      { label: 'Maintenance',        bg: 'rgba(59,130,246,0.12)', color: '#3B82F6', icon: 'wrench-outline' },
  completed:        { label: 'Terminé',            bg: 'rgba(34,197,94,0.12)',  color: '#22C55E', icon: 'check-circle-outline' },
  cancelled:        { label: 'Annulé',             bg: 'rgba(239,68,68,0.12)',  color: '#EF4444', icon: 'cancel' },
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
