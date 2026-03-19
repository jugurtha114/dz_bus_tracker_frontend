import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GlassCard } from '@ui/GlassCard';
import type { Notification } from '@app-types/notification.types';

interface Props {
  notification: Notification;
  onPress?: () => void;
}

const typeIcons: Record<string, string> = {
  trip_update: 'bus-clock',
  driver_approved: 'account-check',
  driver_rejected: 'account-remove',
  bus_approved: 'bus-check',
  bus_rejected: 'bus-alert',
  disruption: 'alert-circle',
  reward: 'gift',
  system: 'information',
  waiting_verified: 'check-circle',
};

export function NotificationCard({ notification, onPress }: Props) {
  const icon = typeIcons[notification.notification_type] ?? 'bell';
  const timeAgo = new Date(notification.created_at).toLocaleString('fr-DZ', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className={`p-4 ${!notification.is_read ? 'border-primary/30' : ''}`}>
        <View className="flex-row gap-3">
          <View className={`w-10 h-10 rounded-xl items-center justify-center ${notification.is_read ? 'bg-white/5' : 'glass-primary'}`}>
            <MaterialCommunityIcons name={icon as never} size={18} color={notification.is_read ? '#94a3b8' : '#06B6D4'} />
          </View>
          <View className="flex-1 gap-1">
            <View className="flex-row items-start justify-between gap-2">
              <Text className="text-text-primary font-semibold text-sm flex-1" numberOfLines={1}>{notification.title}</Text>
              {!notification.is_read && <View className="w-2 h-2 rounded-full bg-primary mt-1 flex-shrink-0" />}
            </View>
            <Text className="text-text-secondary text-xs" numberOfLines={2}>{notification.message}</Text>
            <Text className="text-text-muted text-xs">{timeAgo}</Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}
