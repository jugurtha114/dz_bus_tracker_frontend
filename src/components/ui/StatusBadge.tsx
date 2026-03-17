import React from 'react';
import { View, Text } from 'react-native';

type Status = 'approved' | 'pending' | 'rejected' | 'suspended' | 'active' | 'inactive' | 'maintenance';

interface Props {
  status: Status;
  label?: string;
}

const configs: Record<Status, { bg: string; text: string; dot: string }> = {
  approved: { bg: 'bg-green-500/15', text: 'text-green-400', dot: 'bg-green-400' },
  active: { bg: 'bg-green-500/15', text: 'text-green-400', dot: 'bg-green-400' },
  pending: { bg: 'bg-amber-500/15', text: 'text-amber-400', dot: 'bg-amber-400' },
  rejected: { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400' },
  suspended: { bg: 'bg-slate-500/15', text: 'text-slate-400', dot: 'bg-slate-400' },
  inactive: { bg: 'bg-slate-500/15', text: 'text-slate-400', dot: 'bg-slate-400' },
  maintenance: { bg: 'bg-blue-500/15', text: 'text-blue-400', dot: 'bg-blue-400' },
};

const labels: Record<Status, string> = {
  approved: 'Approuvé',
  active: 'Actif',
  pending: 'En attente',
  rejected: 'Rejeté',
  suspended: 'Suspendu',
  inactive: 'Inactif',
  maintenance: 'Maintenance',
};

export function StatusBadge({ status, label }: Props) {
  const config = configs[status] ?? configs.inactive;
  return (
    <View className={`flex-row items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg}`}>
      <View className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <Text className={`text-xs font-semibold ${config.text}`}>{label ?? labels[status]}</Text>
    </View>
  );
}
