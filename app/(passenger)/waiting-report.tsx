import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { CounterWidget } from '../../src/components/ui/CounterWidget';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SelectField } from '../../src/components/forms/SelectField';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TrackingService } from '../../src/services/tracking.service';
import { StopService } from '../../src/services/stop.service';
import type { Stop } from '../../src/types/stop.types';

export default function WaitingReportScreen() {
  const router = useRouter();
  const { stopId: preselectedStopId } = useLocalSearchParams<{ stopId?: string }>();
  const [count, setCount] = useState(1);
  const [stopId, setStopId] = useState(preselectedStopId ?? '');
  const [stops, setStops] = useState<Stop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    StopService.list({ page_size: 50 }).then((r) => setStops(r.results)).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!stopId) return;
    setIsLoading(true);
    try {
      await TrackingService.reportWaiting({ stop: stopId, count });
      setSubmitted(true);
      setTimeout(() => router.back(), 2000);
    } catch {} finally { setIsLoading(false); }
  };

  const stopOptions = stops.map((s) => ({ label: s.name, value: s.id }));

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <AppBar title="Signaler l'attente" showBack variant="glass" />
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ gap: 20, paddingTop: 20, paddingBottom: 40 }}>
        {submitted ? (
          <View className="items-center py-16 gap-4">
            <View className="w-20 h-20 rounded-full glass-primary items-center justify-center">
              <MaterialCommunityIcons name="check-circle" size={36} color="#06B6D4" />
            </View>
            <View className="items-center gap-2">
              <Text className="text-text-primary font-bold text-xl">Signalement envoyé !</Text>
              <Text className="text-text-secondary text-sm text-center">Merci pour votre contribution. Vous gagnez des points !</Text>
            </View>
          </View>
        ) : (
          <>
            <GlassCard className="p-5 gap-4">
              <View className="flex-row items-center gap-2">
                <MaterialCommunityIcons name="map-marker" size={18} color="#06B6D4" />
                <Text className="text-text-primary font-semibold">Arrêt</Text>
              </View>
              <SelectField
                placeholder="Sélectionner un arrêt"
                options={stopOptions}
                value={stopId}
                onChange={setStopId}
              />
            </GlassCard>

            <GlassCard className="p-5 gap-5 items-center">
              <View className="flex-row items-center gap-2">
                <MaterialCommunityIcons name="account-group" size={18} color="#06B6D4" />
                <Text className="text-text-primary font-semibold">Nombre de personnes en attente</Text>
              </View>
              <CounterWidget value={count} min={1} max={200} onChange={setCount} />
              <Text className="text-text-secondary text-xs text-center">Estimez le nombre de personnes attendant à l'arrêt</Text>
            </GlassCard>

            <PrimaryButton
              label="Envoyer le signalement"
              onPress={handleSubmit}
              loading={isLoading}
              disabled={!stopId}
              icon="send"
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
