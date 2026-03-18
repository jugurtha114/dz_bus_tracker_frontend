import React from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { ToggleSwitch } from '../../src/components/ui/ToggleSwitch';
import { LanguagePicker } from '../../src/components/shared/LanguagePicker';
import { Divider } from '../../src/components/ui/Divider';
import { useUIStore } from '../../src/stores/ui.store';

export default function DriverSettingsScreen() {
  const bgTracking = useUIStore((s) => s.driverBgTracking);
  const notifications = useUIStore((s) => s.driverNotifications);
  const setDriverBgTracking = useUIStore((s) => s.setDriverBgTracking);
  const setDriverNotifications = useUIStore((s) => s.setDriverNotifications);

  return (
    <ScreenContainer scrollable>
      <AppBar title="Paramètres" showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard className="px-4 py-2">
          <View className="flex-row items-center justify-between py-4">
            <View>
              <Text className="text-text-primary font-medium">Tracking GPS actif</Text>
              <Text className="text-text-muted text-xs">Partager ma position en temps réel</Text>
            </View>
            <ToggleSwitch value={bgTracking} onValueChange={setDriverBgTracking} />
          </View>
          <Divider />
          <View className="flex-row items-center justify-between py-4">
            <Text className="text-text-primary font-medium">Notifications</Text>
            <ToggleSwitch value={notifications} onValueChange={setDriverNotifications} />
          </View>
        </GlassCard>
        <GlassCard className="p-4 gap-3">
          <Text className="text-text-secondary text-xs uppercase tracking-wider font-bold">Langue</Text>
          <LanguagePicker />
        </GlassCard>
      </View>
    </ScreenContainer>
  );
}
