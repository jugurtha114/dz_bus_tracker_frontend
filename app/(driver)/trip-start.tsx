import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SelectField } from '../../src/components/forms/SelectField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { TrackingService } from '../../src/services/tracking.service';
import { BusService } from '../../src/services/bus.service';
import { LineService } from '../../src/services/line.service';
import { StopService } from '../../src/services/stop.service';
import type { Bus } from '../../src/types/bus.types';
import type { Line } from '../../src/types/line.types';
import type { Stop } from '../../src/types/stop.types';

export default function TripStartScreen() {
  const router = useRouter();
  const { setActiveTrip } = useTrackingStore();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [busId, setBusId] = useState('');
  const [lineId, setLineId] = useState('');
  const [stopId, setStopId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    BusService.getMyBuses().then(setBuses).catch(() => {});
    LineService.list({ page_size: 50 }).then((r) => setLines(r.results)).catch(() => {});
    StopService.list({ page_size: 100 }).then((r) => setStops(r.results)).catch(() => {});
  }, []);

  const handleStart = async () => {
    if (!busId || !lineId || !stopId) return;
    setIsLoading(true);
    try {
      const trip = await TrackingService.startTrip({ bus: busId, line: lineId, start_stop: stopId });
      setActiveTrip(trip);
      router.replace('/(driver)/tracking' as never);
    } catch {} finally { setIsLoading(false); }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <AppBar title="Démarrer un trajet" showBack variant="glass" />
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ gap: 16, paddingTop: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <GlassCard className="p-4 gap-4">
          <SelectField label="Bus" placeholder="Sélectionner un bus" options={buses.map((b) => ({ label: b.license_plate, value: b.id }))} value={busId} onChange={setBusId} />
          <SelectField label="Ligne" placeholder="Sélectionner une ligne" options={lines.map((l) => ({ label: `${l.code} - ${l.name}`, value: l.id }))} value={lineId} onChange={setLineId} />
          <SelectField label="Arrêt de départ" placeholder="Sélectionner l'arrêt" options={stops.map((s) => ({ label: s.name, value: s.id }))} value={stopId} onChange={setStopId} />
        </GlassCard>
        <PrimaryButton label="Démarrer" onPress={handleStart} loading={isLoading} disabled={!busId || !lineId || !stopId} icon="play-circle" size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}
