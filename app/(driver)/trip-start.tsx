import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SelectField } from '../../src/components/forms/SelectField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { MapWrapper } from '../../src/components/map/MapWrapper';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { TrackingService } from '../../src/services/tracking.service';
import { BusService } from '../../src/services/bus.service';
import { LineService } from '../../src/services/line.service';
import { StopService } from '../../src/services/stop.service';
import type { Bus } from '../../src/types/bus.types';
import type { Line, LineDetail } from '../../src/types/line.types';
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
  const { lineId: preselectedLineId } = useLocalSearchParams<{ lineId?: string }>();
  const { setActiveTrip } = useTrackingStore();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [busId, setBusId] = useState('');
  const [lineId, setLineId] = useState('');
  const [stopId, setStopId] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [lineDetail, setLineDetail] = useState<LineDetail | null>(null);
  const [isLoadingLine, setIsLoadingLine] = useState(false);

  useEffect(() => {
    setIsLoadingData(true);
    Promise.allSettled([
      BusService.getMyBuses().then(setBuses),
      LineService.list({ page_size: 100 }).then((r) => setLines(r.results ?? [])),
      StopService.list({ page_size: 200 }).then((r) => setStops(r.results ?? [])),
    ]).finally(() => setIsLoadingData(false));
  }, []);

  // Pre-select line when navigated from line-selection screen
  useEffect(() => {
    if (preselectedLineId && !isLoadingData) {
      handleLineChange(preselectedLineId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedLineId, isLoadingData]);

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
    } catch (err: unknown) {
      const e = err as { detail?: string; message?: string };
      const message = e.detail ?? e.message ?? 'Impossible de démarrer le trajet.';
      Alert.alert('Erreur', message);
    } finally {
      setIsStarting(false);
    }
  };

  const handleLineChange = async (id: string) => {
    setLineId(id);
    setLineDetail(null);
    setStopId(''); // Reset start stop when line changes
    if (!id) return;
    setIsLoadingLine(true);
    try {
      const detail = await LineService.getById(id);
      setLineDetail(detail);
    } catch { /* ignore */ } finally {
      setIsLoadingLine(false);
    }
  };

  const selectedBus = buses.find((b) => b.id === busId);
  const selectedLine = lines.find((l) => l.id === lineId);
  // When a line is selected and its detail is loaded, restrict start stop to line's stops
  const stopOptions = lineDetail?.stops_details?.length
    ? lineDetail.stops_details.map((s) => ({ label: s.name, value: s.id }))
    : stops.map((s) => ({ label: s.name, value: s.id }));
  const selectedStop = stops.find((s) => s.id === stopId) ?? lineDetail?.stops_details?.find((s) => s.id === stopId);

  const lineRouteCoords: [number, number][] | undefined = lineDetail?.stops_details
    .filter((s) => s.latitude != null && s.longitude != null)
    .map((s) => [s.latitude, s.longitude]) as [number, number][] | undefined;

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
                onChange={handleLineChange}
              />

              <SelectField
                label="Arrêt de départ"
                placeholder={lineId && !lineDetail && isLoadingLine ? 'Chargement des arrêts...' : 'Sélectionner l\'arrêt'}
                options={stopOptions}
                value={stopId}
                onChange={setStopId}
              />
            </GlassCard>

            {/* Line route map preview */}
            {lineId && (
              <GlassCard style={{ overflow: 'hidden' }}>
                <View style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="routes" size={15} color={C.primary} />
                  <Text style={{ color: C.primary, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Aperçu de la ligne {selectedLine?.code}
                  </Text>
                  {isLoadingLine && <ActivityIndicator size={12} color={C.primary} />}
                </View>
                {lineDetail && lineRouteCoords && lineRouteCoords.length >= 2 ? (
                  <View style={{ height: 180, borderRadius: 0, overflow: 'hidden' }}>
                    <MapWrapper
                      buses={[]}
                      onBusPress={() => {}}
                      style={{ flex: 1 }}
                      routeCoords={lineRouteCoords}
                      stops={lineDetail.stops_details.filter((s) => s.latitude != null && s.longitude != null)}
                    />
                  </View>
                ) : !isLoadingLine && lineDetail ? (
                  <View style={{ paddingHorizontal: 14, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <MaterialCommunityIcons name="map-marker-off" size={14} color={C.muted} />
                    <Text style={{ color: C.muted, fontSize: 12 }}>Coordonnées GPS non disponibles</Text>
                  </View>
                ) : null}
                {lineDetail && (
                  <View style={{ paddingHorizontal: 14, paddingBottom: 12, paddingTop: lineRouteCoords && lineRouteCoords.length >= 2 ? 8 : 0, flexDirection: 'row', gap: 16 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MaterialCommunityIcons name="map-marker" size={12} color={C.muted} />
                      <Text style={{ color: C.muted, fontSize: 11 }}>{lineDetail.stops_count} arrêts</Text>
                    </View>
                    {lineDetail.frequency_minutes && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <MaterialCommunityIcons name="clock-outline" size={12} color={C.muted} />
                        <Text style={{ color: C.muted, fontSize: 11 }}>Toutes les {lineDetail.frequency_minutes} min</Text>
                      </View>
                    )}
                  </View>
                )}
              </GlassCard>
            )}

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
