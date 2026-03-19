import React from 'react';
import { Modal, View, Text, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { PrimaryButton } from '@ui/PrimaryButton';
import { DangerButton } from '@ui/DangerButton';
import { SecondaryButton } from '@ui/SecondaryButton';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  danger?: boolean;
}

export function ConfirmDialog({ visible, title, message, confirmLabel = 'Confirmer', cancelLabel = 'Annuler', onConfirm, onCancel, loading = false, danger = false }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <BlurView intensity={20} tint="dark" style={{ flex: 1 }}>
        <Pressable className="flex-1" onPress={onCancel} />
        <View className="absolute inset-0 items-center justify-center px-6" pointerEvents="box-none">
          <View className="glass rounded-2xl p-6 w-full max-w-sm gap-4">
            <View className="gap-2">
              <Text className="text-text-primary font-bold text-lg">{title}</Text>
              <Text className="text-text-secondary text-sm">{message}</Text>
            </View>
            <View className="flex-row gap-3">
              <SecondaryButton label={cancelLabel} onPress={onCancel} className="flex-1" />
              {danger
                ? <DangerButton label={confirmLabel} onPress={onConfirm} loading={loading} className="flex-1" />
                : <PrimaryButton label={confirmLabel} onPress={onConfirm} loading={loading} className="flex-1" />}
            </View>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}
