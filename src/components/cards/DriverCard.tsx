import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { GlassCard } from '@ui/GlassCard';
import { Avatar } from '@ui/Avatar';
import { StatusBadge } from '@ui/StatusBadge';
import { RatingStars } from '@ui/RatingStars';
import type { Driver } from '@app-types/driver.types';

interface Props {
  driver: Driver;
  onApprove?: () => void;
  onReject?: () => void;
  onPress?: () => void;
  showActions?: boolean;
}

export function DriverCard({ driver, onApprove, onReject, onPress, showActions = false }: Props) {
  // Backend may return full_name directly with user_details: null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = driver as unknown as any;
  const name = driver.user_details
    ? `${driver.user_details.first_name} ${driver.user_details.last_name}`.trim()
    : (raw.full_name ?? 'Chauffeur');
  const avatarUri = driver.user_details?.avatar ?? raw.avatar ?? undefined;
  const licenseNum = driver.driver_license_number ?? raw.license_number ?? '';
  const rating = typeof driver.rating === 'string' ? parseFloat(driver.rating) : (driver.rating ?? 0);
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="min-h-[44px]">
      <GlassCard className="p-4 gap-3">
        <View className="flex-row items-center gap-3">
          <Avatar uri={avatarUri} name={name} size="md" />
          <View className="flex-1 gap-1">
            <Text className="text-text-primary font-semibold text-sm">{name}</Text>
            <Text className="text-text-secondary text-xs">{licenseNum}</Text>
            <RatingStars value={rating} size={14} readonly />
          </View>
          <StatusBadge status={driver.status as 'approved' | 'pending' | 'rejected' | 'suspended'} />
        </View>
        {showActions && (driver.status === 'pending_approval' || (raw.status === 'pending')) && (
          <View className="flex-row gap-2 pt-1">
            <TouchableOpacity
              onPress={onApprove}
              className="flex-1 bg-primary/15 border border-primary/30 py-2 rounded-lg items-center min-h-[44px] justify-center"
              accessibilityLabel="Approuver le chauffeur"
            >
              <Text className="text-primary text-sm font-semibold">Approuver</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onReject}
              className="flex-1 bg-red-500/10 border border-red-500/30 py-2 rounded-lg items-center min-h-[44px] justify-center"
              accessibilityLabel="Rejeter le chauffeur"
            >
              <Text className="text-red-400 text-sm font-semibold">Rejeter</Text>
            </TouchableOpacity>
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
}
