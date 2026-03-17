import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { ToggleSwitch } from '../../src/components/ui/ToggleSwitch';
import { Divider } from '../../src/components/ui/Divider';
import { NotificationService } from '../../src/services/notification.service';

const PREFS = [
  { key: 'trip_updates', label: 'Mises à jour des trajets' },
  { key: 'disruptions', label: 'Perturbations de service' },
  { key: 'rewards', label: 'Récompenses' },
  { key: 'waiting_verified', label: 'Signalement vérifié' },
];

export default function NotificationPreferencesScreen() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    NotificationService.getPreferences().then(setPrefs).catch(() => {});
  }, []);

  const toggle = async (key: string, value: boolean) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    try { await NotificationService.updatePreferences(updated); } catch {}
  };

  return (
    <ScreenContainer scrollable>
      <AppBar title="Préférences notifications" showBack variant="glass" />
      <View className="px-4 pt-4">
        <GlassCard className="px-4 py-2">
          {PREFS.map((pref, i) => (
            <View key={pref.key}>
              <View className="flex-row items-center justify-between py-4 min-h-[52px]">
                <Text className="text-text-primary font-medium flex-1 pr-4">{pref.label}</Text>
                <ToggleSwitch value={prefs[pref.key] ?? true} onValueChange={(v) => toggle(pref.key, v)} />
              </View>
              {i < PREFS.length - 1 && <Divider />}
            </View>
          ))}
        </GlassCard>
      </View>
    </ScreenContainer>
  );
}
