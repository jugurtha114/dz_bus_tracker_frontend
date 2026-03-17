import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { CounterWidget } from '../../src/components/ui/CounterWidget';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PassengerCounterScreen() {
  const router = useRouter();
  const { activeTrip, setActiveTrip } = useTrackingStore();
  const [count, setCount] = useState(activeTrip?.passenger_count ?? 0);

  const handleSave = () => {
    if (activeTrip) setActiveTrip({ ...activeTrip, passenger_count: count });
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <AppBar title="Compteur passagers" showBack variant="glass" />
      <View className="flex-1 items-center justify-center px-6 gap-8">
        <GlassCard variant="primary" className="w-full p-6 items-center gap-4">
          <View className="flex-row items-center gap-2">
            <MaterialCommunityIcons name="account-group" size={20} color="#21c45d" />
            <Text className="text-text-primary font-semibold">Passagers à bord</Text>
          </View>
          <CounterWidget value={count} min={0} max={100} onChange={setCount} />
          {activeTrip?.bus_details && (
            <Text className="text-text-muted text-xs">Capacité: {activeTrip.bus_details.license_plate}</Text>
          )}
        </GlassCard>
        <PrimaryButton label="Enregistrer" onPress={handleSave} className="w-full" icon="check" />
      </View>
    </SafeAreaView>
  );
}
