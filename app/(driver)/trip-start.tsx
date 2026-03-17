import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SelectField } from '../../src/components/forms/SelectField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { TrackingService } from '../../src/services/tracking.service';
import { BusService } from '../../src/services/bus.service';
import { LineService } from '../../src/services/line.service';
import { StopService } from '../../src/services/stop.service';
import type { Bus } from '../../src/types/bus.types';
import type { Line } from '../../src/types/line.types';
import type { Stop } from '../../src/types/stop.types';

const C = {
  bg: '#030D1A',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  card: 'rgba(13,31,53,0.80)',
};

export default function TripStartScreen() {
  const router = useRouter();
  const { setActiveTrip } = useTrackingStore();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [busId, setBusId] = useState('');
  const [lineId, setLineId] = useState('');
  const [stopId, setStopId] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    setIsLoadingData(true);
    Promise.allSettled([
      BusService.getMyBuses().then(setBuses),
      LineService.list({ page_size: 100 }).then((r) => setLines(r.results ?? [])),
      StopService.list({ page_size: 200 }).then((r) => setStops(r.results ?? [])),
    ]).finally(() => setIsLoadingData(false));
  }, []);

  const handleStart = async () => {
    if (!busId) {
      Alert.alert('Sélection requise', 'Veuillez sélectionner un bus.');
      return;
    }
    if (!lineId) {
      Alert.alert('Sélection requise', 'Veuillez sélectionner une ligne.');
      return;
    }
    if (!stopId) {
      Alert.alert('Sélection requise', "Veuillez sélectionner l'arrêt de départ.");
      return;
    }

    setIsStarting(true);
    try {
      const trip = await TrackingService.startTrip({ bus: busId, line: lineId, start_stop: stopId });
      setActiveTrip(trip);
      router.replace('/(driver)/tracking' as never);
    } catch (err: any) {
      const message = err?.response?.data?.detail ?? err?.message ?? 'Impossible de démarrer le trajet.';
      Alert.alert('Erreur', message);
    } finally {
      setIsStarting(false);
    }
  };

  const selectedBus = buses.find((b) => b.id === busId);
  const selectedLine = lines.find((l) => l.id === lineId);
  const selectedStop = stops.find((s) => s.id === stopId);

  const canStart = !!busId && !!lineId && !!stopId;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <AppBar title="Démarrer un trajet" showBack variant="glass" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {isLoadingData ? (
          <View style={{ gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={{ backgroundColor: C.card, borderRadius: 14, padding: 14, gap: 8 }}>
                <SkeletonLoader height={14} width="40%" />
                <SkeletonLoader height={46} />
              </View>
            ))}
          </View>
        ) : (
          <>
            <GlassCard style={{ padding: 16, gap: 16 }}>
              <SelectField
                label="Bus"
                placeholder="Sélectionner votre bus"
                options={buses.map((b) => ({
                  label: `${b.license_plate}${b.model ? ` · ${b.model}` : ''}`,
                  value: b.id,
                }))}
                value={busId}
                onChange={setBusId}
              />

              <SelectField
                label="Ligne"
                placeholder="Sélectionner une ligne"
                options={lines.map((l) => ({
                  label: `${l.code} - ${l.name}`,
                  value: l.id,
                }))}
                value={lineId}
                onChange={setLineId}
              />

              <SelectField
                label="Arrêt de départ"
                placeholder="Sélectionner l'arrêt"
                options={stops.map((s) => ({
                  label: s.name,
                  value: s.id,
                }))}
                value={stopId}
                onChange={setStopId}
              />
            </GlassCard>

            {/* Summary card */}
            {canStart && (
              <GlassCard variant="primary" style={{ padding: 16, gap: 10 }}>
                <Text style={{ color: C.primary, fontWeight: '700', fontSize: 14, marginBottom: 4 }}>
                  Résumé du trajet
                </Text>
                {selectedBus && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <MaterialCommunityIcons name="bus" size={16} color={C.primary} />
                    <Text style={{ color: C.text, fontSize: 13 }}>{selectedBus.license_plate} — {selectedBus.model}</Text>
                  </View>
                )}
                {selectedLine && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <MaterialCommunityIcons name="routes" size={16} color={C.primary} />
                    <Text style={{ color: C.text, fontSize: 13 }}>Ligne {selectedLine.code} — {selectedLine.name}</Text>
                  </View>
                )}
                {selectedStop && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <MaterialCommunityIcons name="map-marker" size={16} color={C.primary} />
                    <Text style={{ color: C.text, fontSize: 13 }}>Départ: {selectedStop.name}</Text>
                  </View>
                )}
              </GlassCard>
            )}

            {buses.length === 0 && (
              <GlassCard style={{ padding: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <MaterialCommunityIcons name="bus-alert" size={20} color="#F59E0B" />
                  <Text style={{ color: '#F59E0B', fontSize: 13, flex: 1 }}>
                    Aucun bus enregistré. Enregistrez un bus d'abord.
                  </Text>
                </View>
              </GlassCard>
            )}

            <PrimaryButton
              label="Démarrer le trajet"
              onPress={handleStart}
              loading={isStarting}
              disabled={!canStart}
              icon="play-circle"
              size="lg"
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
