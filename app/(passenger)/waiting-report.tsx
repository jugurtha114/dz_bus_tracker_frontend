import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { CounterWidget } from '../../src/components/ui/CounterWidget';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SelectField } from '../../src/components/forms/SelectField';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { TrackingService } from '../../src/services/tracking.service';
import { StopService } from '../../src/services/stop.service';
import type { Stop } from '../../src/types/stop.types';

const C = {
  bg: '#030D1A',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  card: 'rgba(13,31,53,0.80)',
};

export default function WaitingReportScreen() {
  const router = useRouter();
  const { stopId: preselectedStopId, stopName: preselectedStopName } = useLocalSearchParams<{ stopId?: string; stopName?: string }>();

  const [count, setCount] = useState(1);
  const [stopId, setStopId] = useState(preselectedStopId ?? '');
  const [stops, setStops] = useState<Stop[]>([]);
  const [isLoadingStops, setIsLoadingStops] = useState(true);
  const [stopsError, setStopsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const userLocationRef = useRef<{ latitude: number; longitude: number } | null>(null);

  const loadStops = () => {
    setIsLoadingStops(true);
    setStopsError(false);
    StopService.list({ page_size: 100 })
      .then((r) => setStops(r.results ?? []))
      .catch(() => setStopsError(true))
      .finally(() => setIsLoadingStops(false));
  };

  useEffect(() => {
    loadStops();
    // Silently grab user location for confidence scoring (best-effort, no permission prompt)
    Location.getForegroundPermissionsAsync().then(({ status }) => {
      if (status === 'granted') {
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
          .then((loc) => { userLocationRef.current = loc.coords; })
          .catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!stopId) {
      Alert.alert('Arrêt requis', 'Veuillez sélectionner un arrêt.');
      return;
    }
    setIsSubmitting(true);
    setFieldError(null);
    try {
      const loc = userLocationRef.current;
      // Compute haversine distance to stop for confidence scoring
      let confidenceLevel: 'low' | 'medium' | 'high' = 'low';
      if (loc) {
        const stop = stops.find((s) => s.id === stopId);
        if (stop?.latitude != null && stop?.longitude != null) {
          const R = 6371000;
          const dLat = (stop.latitude - loc.latitude) * (Math.PI / 180);
          const dLon = (stop.longitude - loc.longitude) * (Math.PI / 180);
          const a = Math.sin(dLat / 2) ** 2 + Math.cos(loc.latitude * (Math.PI / 180)) * Math.cos(stop.latitude * (Math.PI / 180)) * Math.sin(dLon / 2) ** 2;
          const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          confidenceLevel = dist < 50 ? 'high' : dist < 300 ? 'medium' : 'low';
        } else {
          confidenceLevel = 'medium';
        }
      }
      await TrackingService.reportWaiting({
        stop: stopId,
        reported_count: count,
        confidence_level: confidenceLevel,
        ...(loc ? { reporter_latitude: loc.latitude, reporter_longitude: loc.longitude } : {}),
      });
      setSubmitted(true);
      setTimeout(() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(passenger)/' as never);
        }
      }, 2000);
    } catch (err: unknown) {
      const e = err as { detail?: string; errors?: Record<string, string[]>; message?: string };
      const errors = e.errors ?? {};
      const fieldMsg = errors.reported_count?.[0] ?? errors.stop?.[0] ?? errors.non_field_errors?.[0];
      if (fieldMsg) {
        setFieldError(fieldMsg);
      } else {
        const message = e.detail ?? e.message ?? 'Impossible d\'envoyer le signalement.';
        Alert.alert('Erreur', message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Find stop name for display when preselected
  const selectedStop = stops.find((s) => s.id === stopId);
  const displayStopName = preselectedStopName ?? selectedStop?.name;
  const stopOptions = stops.map((s) => ({ label: s.name, value: s.id }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <AppBar title="Signaler l'attente" showBack variant="glass" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 20, paddingTop: 20, paddingHorizontal: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {submitted ? (
          <View style={{ alignItems: 'center', paddingVertical: 64, gap: 16 }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(6,182,212,0.15)', borderWidth: 2, borderColor: 'rgba(6,182,212,0.35)', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name="check-circle" size={40} color={C.primary} />
            </View>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 22, textAlign: 'center' }}>Signalement envoyé !</Text>
              <Text style={{ color: C.muted, fontSize: 14, textAlign: 'center', lineHeight: 20 }}>
                Merci pour votre contribution.{'\n'}Vous gagnez des points de réputation !
              </Text>
            </View>
          </View>
        ) : (
          <>
            {/* Stop selection */}
            <GlassCard style={{ padding: 16, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="map-marker" size={18} color={C.primary} />
                <Text style={{ color: C.text, fontWeight: '600', fontSize: 15 }}>Arrêt</Text>
              </View>

              {preselectedStopId && displayStopName ? (
                // Show pre-selected stop name as a non-editable chip
                <View style={{ backgroundColor: 'rgba(6,182,212,0.10)', borderRadius: 10, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="map-marker-check" size={18} color={C.primary} />
                  <Text style={{ color: C.text, fontWeight: '600', fontSize: 14 }}>{displayStopName}</Text>
                </View>
              ) : isLoadingStops ? (
                <SkeletonLoader height={46} borderRadius={12} />
              ) : stopsError ? (
                <TouchableOpacity
                  onPress={loadStops}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', paddingHorizontal: 14, paddingVertical: 12 }}
                  accessibilityLabel="Réessayer le chargement des arrêts"
                >
                  <MaterialCommunityIcons name="reload" size={16} color="#EF4444" />
                  <Text style={{ color: '#EF4444', fontSize: 13, flex: 1 }}>Erreur de chargement — Appuyer pour réessayer</Text>
                </TouchableOpacity>
              ) : (
                <SelectField
                  placeholder="Sélectionner un arrêt"
                  options={stopOptions}
                  value={stopId}
                  onChange={setStopId}
                />
              )}
            </GlassCard>

            {/* Counter */}
            <GlassCard style={{ padding: 20, gap: 16, alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="account-group" size={20} color={C.primary} />
                <Text style={{ color: C.text, fontWeight: '600', fontSize: 15 }}>Personnes en attente</Text>
              </View>

              <CounterWidget value={count} min={1} max={200} onChange={setCount} />

              {fieldError && (
                <View style={{ backgroundColor: 'rgba(239,68,68,0.10)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)', paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' }}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#EF4444" />
                  <Text style={{ color: '#EF4444', fontSize: 12, flex: 1 }}>{fieldError}</Text>
                </View>
              )}

              <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18 }}>
                Estimez le nombre de personnes attendant à cet arrêt
              </Text>
            </GlassCard>

            {/* Info card */}
            <GlassCard style={{ padding: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <MaterialCommunityIcons name="information-outline" size={18} color={C.primary} style={{ marginTop: 1 }} />
              <Text style={{ color: C.muted, fontSize: 12, flex: 1, lineHeight: 18 }}>
                Vos signalements aident les autres passagers à planifier leur trajet. Plus vos signalements sont précis, plus vous gagnez de points.
              </Text>
            </GlassCard>

            <PrimaryButton
              label="Envoyer le signalement"
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={!stopId || isSubmitting}
              icon="send"
              size="lg"
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
