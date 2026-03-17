import React from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { ToggleSwitch } from '../../src/components/ui/ToggleSwitch';
import { LanguagePicker } from '../../src/components/shared/LanguagePicker';
import { Divider } from '../../src/components/ui/Divider';

export default function SettingsScreen() {
  const [darkMode, setDarkMode] = React.useState(true);
  const [locationBg, setLocationBg] = React.useState(false);

  return (
    <ScreenContainer scrollable>
      <AppBar title="Paramètres" showBack variant="glass" />
      <View className="px-4 pt-4 gap-4">
        <GlassCard className="px-4 py-2">
          <View className="flex-row items-center justify-between py-4">
            <Text className="text-text-primary font-medium">Mode sombre</Text>
            <ToggleSwitch value={darkMode} onValueChange={setDarkMode} />
          </View>
          <Divider />
          <View className="flex-row items-center justify-between py-4">
            <Text className="text-text-primary font-medium">Localisation en arrière-plan</Text>
            <ToggleSwitch value={locationBg} onValueChange={setLocationBg} />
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
