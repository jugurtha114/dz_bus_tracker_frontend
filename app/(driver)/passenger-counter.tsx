import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { CounterWidget } from '../../src/components/ui/CounterWidget';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

export default function PassengerCounterScreen() {
  const router = useRouter();
  const { activeTrip, setActiveTrip } = useTrackingStore();
  const [count, setCount] = useState(activeTrip?.passenger_count ?? 0);
  const [isLoading, setIsLoading] = useState(false);

  const max = activeTrip?.max_passenger_count ?? 100;

  const handleSave = async () => {
    if (!activeTrip) { router.back(); return; }
    if (count < 0 || count > max) {
      Alert.alert('Valeur invalide', `Le nombre de passagers doit être entre 0 et ${max}.`);
      return;
    }
    setIsLoading(true);
    try {
      // TripUpdateSerializer only allows end_time/end_stop/notes — use the bus action endpoint
      const busId = activeTrip.bus_details?.id;
      if (busId) {
        await apiClient.post(ENDPOINTS.BUSES.UPDATE_PASSENGER_COUNT(busId), { count });
      }
      setActiveTrip({ ...activeTrip, passenger_count: count });
      router.back();
    } catch {
      // Update locally even if API fails, but inform the user
      setActiveTrip({ ...activeTrip, passenger_count: count });
      Alert.alert('Synchronisation échouée', 'Le compteur a été mis à jour localement, mais la synchronisation avec le serveur a échoué.', [{ text: 'OK', onPress: () => router.back() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <AppBar title="Compteur passagers" showBack variant="glass" />
      <View className="flex-1 items-center justify-center px-6 gap-8">
        <GlassCard variant="primary" className="w-full p-6 items-center gap-4">
          <View className="flex-row items-center gap-2">
            <MaterialCommunityIcons name="account-group" size={20} color="#06B6D4" />
            <Text className="text-text-primary font-semibold">Passagers à bord</Text>
          </View>
          <CounterWidget value={count} min={0} max={max} onChange={setCount} />
          {activeTrip?.bus_details && (
            <Text className="text-text-muted text-xs">Bus: {activeTrip.bus_details.license_plate}</Text>
          )}
        </GlassCard>
        <PrimaryButton label="Enregistrer" onPress={handleSave} loading={isLoading} className="w-full" icon="check" />
      </View>
    </SafeAreaView>
  );
}
