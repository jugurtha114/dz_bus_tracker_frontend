import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { GlassCard } from '../../src/components/ui/GlassCard';
import { useLocation } from '../../src/hooks/useLocation';
import { useTrackingStore } from '../../src/stores/tracking.store';
import { TrackingService } from '../../src/services/tracking.service';
import { BusService } from '../../src/services/bus.service';
import { MapWrapper } from '../../src/components/map/MapWrapper';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';

// ─── Color constants ────────────────────────────────────────────────────────
const C = {
  primary: '#06B6D4',
  bgUltra: '#030D1A',
  bgDark: '#060F1E',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
  amber: '#F59E0B',
  green: '#22C55E',
  glass: 'rgba(13, 31, 53, 0.88)',
  glassBorder: 'rgba(6, 182, 212, 0.20)',
  glassStrong: 'rgba(3, 13, 26, 0.95)',
} as const;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatDistance(km?: number): string {
  if (km == null) return '–';
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

// ─── Pulsing dot component ────────────────────────────────────────────────────
function PulsingDot() {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.5, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ])
    ).start();
  }, [scale]);

  return (
    <View style={{ width: 10, height: 10, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: C.green,
          transform: [{ scale }],
        }}
      />
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function DriverTrackingScreen() {
  const router = useRouter();
  const { activeTrip, setActiveTrip, setIsTracking } = useTrackingStore();
  const [anomalyModalVisible, setAnomalyModalVisible] = useState(false);
  const [anomalyText, setAnomalyText] = useState('');
  const [gpsSyncError, setGpsSyncError] = useState(false);
  const gpsSyncErrorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { location } = useLocation({ watch: true, distanceInterval: 30, timeInterval: 15000 });

  // Keep a stable ref to location so the interval can read it without re-subscribing
  const locationRef = useRef(location);
  locationRef.current = location;

  // ── Elapsed timer ──────────────────────────────────────────────────────────
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => {
    if (!activeTrip?.started_at) return 0;
    return Math.floor((Date.now() - new Date(activeTrip.started_at).getTime()) / 1000);
  });

  useEffect(() => {
    if (!activeTrip?.started_at) return;
    const startMs = new Date(activeTrip.started_at).getTime();
    const id = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startMs) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [activeTrip?.started_at]);

  // ── Location broadcast ─────────────────────────────────────────────────────
  useEffect(() => {
    const busId = activeTrip?.bus_details?.id;
    if (!busId) return;
    setIsTracking(true);
    const id = setInterval(() => {
      const loc = locationRef.current;
      if (loc) {
        BusService.updateLocation(busId, {
          latitude: loc.latitude,
          longitude: loc.longitude,
          heading: loc.heading,
          // expo-location returns speed in m/s — convert to km/h for backend storage
          speed: loc.speed != null ? Math.round(loc.speed * 3.6) : undefined,
        }).then(() => {
          setGpsSyncError(false);
          if (gpsSyncErrorTimer.current) { clearTimeout(gpsSyncErrorTimer.current); gpsSyncErrorTimer.current = null; }
        }).catch(() => {
          setGpsSyncError(true);
        });
      }
    }, 15000);
    return () => {
      clearInterval(id);
      if (gpsSyncErrorTimer.current) clearTimeout(gpsSyncErrorTimer.current);
      setIsTracking(false);
    };
  }, [activeTrip?.bus_details?.id, setIsTracking]);

  // ── Passenger count with 1-second debounced sync ───────────────────────────
  const [passengerCount, setPassengerCount] = useState<number>(
    activeTrip?.passenger_count ?? 0
  );
  const passengerSyncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Ref tracks the latest count so rapid taps don't stale-close over an old value
  const passengerCountRef = useRef(activeTrip?.passenger_count ?? 0);

  const updatePassengers = useCallback(
    (delta: number) => {
      if (!activeTrip) return;
      const next = Math.max(0, passengerCountRef.current + delta);
      passengerCountRef.current = next;
      setPassengerCount(next);
      if (passengerSyncTimer.current) clearTimeout(passengerSyncTimer.current);
      passengerSyncTimer.current = setTimeout(() => {
        const busId = activeTrip?.bus_details?.id;
        if (busId) {
          // Backend: POST /buses/{id}/update_passenger_count/ with { count }
          // TripUpdateSerializer only allows end_time/end_stop/notes — do NOT patch trip directly
          apiClient
            .post(ENDPOINTS.BUSES.UPDATE_PASSENGER_COUNT(busId), { count: passengerCountRef.current })
            .catch(() => {});
        }
      }, 1000);
    },
    [activeTrip]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (passengerSyncTimer.current) clearTimeout(passengerSyncTimer.current);
    };
  }, []);

  // ── Anomaly report ─────────────────────────────────────────────────────────
  const submitAnomaly = useCallback((description: string) => {
    if (!description.trim()) return;
    apiClient
      .post(ENDPOINTS.TRACKING.ANOMALIES, {
        type: 'other',
        severity: 'medium',
        description: description.trim(),
        bus: activeTrip?.bus_details?.id,
        line: activeTrip?.line_details?.id,
      })
      .then(() => Alert.alert('Anomalie signalée', 'Votre signalement a été envoyé.'))
      .catch(() => Alert.alert('Erreur', 'Impossible d\'envoyer le signalement.'));
  }, [activeTrip]);

  const handleReportAnomaly = useCallback(() => {
    if (Platform.OS === 'ios') {
      Alert.prompt(
        'Signaler une anomalie',
        'Décrivez le problème rencontré :',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Envoyer', onPress: (d?: string) => submitAnomaly(d ?? '') },
        ],
        'plain-text',
        '',
        'default'
      );
    } else {
      setAnomalyText('');
      setAnomalyModalVisible(true);
    }
  }, [submitAnomaly]);

  // ── End trip ───────────────────────────────────────────────────────────────
  const handleEndTrip = useCallback(() => {
    Alert.alert(
      'Terminer le trajet',
      'Confirmer la fin du trajet en cours ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Terminer',
          style: 'destructive',
          onPress: async () => {
            if (!activeTrip) return;
            try {
              await TrackingService.endTrip(activeTrip.id);
            } catch {
              // Ignore – still navigate away
            } finally {
              setActiveTrip(null);
              router.replace('/(driver)' as never);
            }
          },
        },
      ]
    );
  }, [activeTrip, setActiveTrip, router]);

  // ── No active trip guard ───────────────────────────────────────────────────
  if (!activeTrip) {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="bus-alert" size={56} color={C.muted} />
        <Text style={styles.noTripTitle}>Aucun trajet actif</Text>
        <Text style={styles.noTripSub}>Démarrez un trajet depuis le tableau de bord.</Text>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.replace('/(driver)' as never)}
          accessibilityRole="button"
          accessibilityLabel="Retour au tableau de bord"
        >
          <Text style={styles.backBtnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Map data ───────────────────────────────────────────────────────────────
  const driverBuses = location
    ? [
        {
          id: activeTrip.bus_details?.id ?? 'driver-location',
          license_plate: activeTrip.bus_details?.license_plate ?? '',
          model: activeTrip.bus_details?.model ?? '',
          latitude: location.latitude,
          longitude: location.longitude,
          heading: location.heading,
          current_speed: location.speed,
        },
      ]
    : [];

  const speedKmh = Math.round((location?.speed ?? 0) * 3.6);
  const lineName = activeTrip.line_details?.name ?? activeTrip.line_details?.code ?? 'Ligne';
  const capacity = activeTrip.max_passenger_count ?? 40;
  const distanceTraveled = activeTrip.distance_km;

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <View style={styles.root}>
      {/* Anomaly modal (Android-safe replacement for Alert.prompt) */}
      <Modal visible={anomalyModalVisible} transparent animationType="slide" onRequestClose={() => setAnomalyModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: C.bgDark, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 36, gap: 14, borderWidth: 1, borderColor: C.glassBorder }}>
              <Text style={{ color: C.text, fontSize: 17, fontWeight: '700' }}>Signaler une anomalie</Text>
              <TextInput
                value={anomalyText}
                onChangeText={setAnomalyText}
                placeholder="Décrivez le problème..."
                placeholderTextColor={C.muted}
                multiline
                numberOfLines={3}
                style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', color: C.text, padding: 12, fontSize: 14, minHeight: 80, textAlignVertical: 'top' }}
              />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity onPress={() => setAnomalyModalVisible(false)} style={{ flex: 1, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', paddingVertical: 13, alignItems: 'center' }}>
                  <Text style={{ color: C.muted, fontWeight: '600' }}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => { submitAnomaly(anomalyText); setAnomalyModalVisible(false); }}
                  style={{ flex: 1, borderRadius: 12, backgroundColor: C.amber, paddingVertical: 13, alignItems: 'center' }}
                >
                  <Text style={{ color: C.bgDark, fontWeight: '700' }}>Envoyer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      {/* Full-screen map */}
      <MapWrapper
        buses={driverBuses as never}
        onBusPress={() => {}}
        style={StyleSheet.absoluteFillObject}
        userLocation={location}
        showUserLocation
      />

      {/* ── Top overlay bar ────────────────────────────────────────────────── */}
      <SafeAreaView
        style={styles.topOverlay}
        edges={['top']}
        pointerEvents="box-none"
      >
        <View style={styles.topRow}>
          {/* Line badge */}
          <GlassCard variant="dark" style={styles.lineBadge}>
            <PulsingDot />
            <Text style={styles.lineName} numberOfLines={1}>
              {lineName}
            </Text>
            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>ACTIF</Text>
            </View>
          </GlassCard>

          {/* Timer */}
          <GlassCard variant="dark" style={styles.timerBadge}>
            <MaterialCommunityIcons name="timer-outline" size={14} color={C.primary} />
            <Text style={styles.timerText}>{formatElapsed(elapsedSeconds)}</Text>
          </GlassCard>

          {/* GPS sync error indicator */}
          {gpsSyncError && (
            <GlassCard variant="dark" style={styles.gpsBadge}>
              <MaterialCommunityIcons name="wifi-off" size={14} color={C.danger} />
              <Text style={styles.gpsErrorText}>GPS</Text>
            </GlassCard>
          )}
        </View>
      </SafeAreaView>

      {/* ── Bottom panel ───────────────────────────────────────────────────── */}
      <View style={styles.bottomPanel} pointerEvents="box-none">
        <View style={styles.panelInner}>

          {/* Row 1 — Speed + Next stop */}
          <View style={styles.row}>
            {/* Speed */}
            <View style={styles.speedBlock}>
              <Text style={styles.speedNumber}>{speedKmh}</Text>
              <Text style={styles.speedUnit}>km/h</Text>
            </View>

            {/* Divider */}
            <View style={styles.verticalDivider} />

            {/* Destination */}
            <View style={styles.nextStopBlock}>
              <Text style={styles.sectionLabel}>LIGNE</Text>
              <Text style={styles.nextStopName} numberOfLines={1}>
                {activeTrip.line_details?.name ?? activeTrip.line_details?.code ?? lineName}
              </Text>
              {distanceTraveled != null && (
                <Text style={styles.nextStopSub}>
                  {formatDistance(distanceTraveled)} parcouru
                </Text>
              )}
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 2 — Passenger count */}
          <View style={styles.passengerRow}>
            <View style={styles.passengerLeft}>
              <MaterialCommunityIcons name="account-group" size={18} color={C.primary} />
              <Text style={styles.sectionLabel}>PASSAGERS</Text>
            </View>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => updatePassengers(-1)}
                accessibilityRole="button"
                accessibilityLabel="Diminuer passagers"
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              >
                <MaterialCommunityIcons name="minus" size={18} color={C.text} />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{passengerCount}</Text>
              <TouchableOpacity
                style={[styles.counterBtn, styles.counterBtnPlus]}
                onPress={() => updatePassengers(1)}
                accessibilityRole="button"
                accessibilityLabel="Augmenter passagers"
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              >
                <MaterialCommunityIcons name="plus" size={18} color={C.bgDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.capacityText}>/ {capacity} places</Text>
          </View>

          <View style={styles.divider} />

          {/* Row 3 — Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="map-marker-distance" size={16} color={C.primary} />
              <Text style={styles.statValue}>{formatDistance(distanceTraveled)}</Text>
              <Text style={styles.statLabel}>Distance</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="clock-outline" size={16} color={C.primary} />
              <Text style={styles.statValue}>{formatElapsed(elapsedSeconds)}</Text>
              <Text style={styles.statLabel}>Durée</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="bus-stop" size={16} color={C.primary} />
              <Text style={styles.statValue}>—</Text>
              <Text style={styles.statLabel}>Arrêts</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Row 4 — Action buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.anomalyBtn}
              onPress={handleReportAnomaly}
              accessibilityRole="button"
              accessibilityLabel="Signaler une anomalie"
            >
              <MaterialCommunityIcons name="alert-outline" size={18} color={C.amber} />
              <Text style={styles.anomalyBtnText}>Signaler anomalie</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.endTripBtn}
              onPress={handleEndTrip}
              accessibilityRole="button"
              accessibilityLabel="Terminer le trajet"
            >
              <MaterialCommunityIcons name="stop-circle" size={18} color={C.text} />
              <Text style={styles.endTripBtnText}>Terminer</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bgUltra,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: C.bgUltra,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  noTripTitle: {
    color: C.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
  },
  noTripSub: {
    color: C.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  backBtn: {
    marginTop: 16,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  backBtnText: {
    color: C.bgDark,
    fontWeight: '700',
    fontSize: 15,
  },

  // Top overlay
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 10,
  },
  lineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    flex: 1,
  },
  lineName: {
    color: C.text,
    fontWeight: '700',
    fontSize: 15,
    flex: 1,
  },
  activeBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.18)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.35)',
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  activeText: {
    color: '#22C55E',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  timerText: {
    color: C.primary,
    fontWeight: '700',
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 5,
  },
  gpsErrorText: {
    color: C.danger,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
  },

  // Bottom panel
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  panelInner: {
    backgroundColor: C.glassStrong,
    borderTopWidth: 1,
    borderTopColor: C.glassBorder,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 34,
    paddingHorizontal: 20,
    gap: 14,
  },

  // Row 1 — speed + next stop
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  speedBlock: {
    alignItems: 'center',
    width: 80,
  },
  speedNumber: {
    color: C.text,
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 46,
    letterSpacing: -1,
  },
  speedUnit: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: -2,
  },
  verticalDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginHorizontal: 16,
  },
  nextStopBlock: {
    flex: 1,
    gap: 3,
  },
  sectionLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  nextStopName: {
    color: C.text,
    fontSize: 16,
    fontWeight: '700',
  },
  nextStopSub: {
    color: C.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },

  // Row 2 — passenger counter
  passengerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  passengerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  counterBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnPlus: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  counterValue: {
    color: C.text,
    fontSize: 26,
    fontWeight: '800',
    minWidth: 36,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  capacityText: {
    color: C.muted,
    fontSize: 13,
    fontWeight: '500',
  },

  // Row 3 — stats
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  statValue: {
    color: C.text,
    fontSize: 15,
    fontWeight: '700',
  },
  statLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },

  // Row 4 — action buttons
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  anomalyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.amber,
    paddingVertical: 13,
  },
  anomalyBtnText: {
    color: C.amber,
    fontSize: 14,
    fontWeight: '700',
  },
  endTripBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: C.danger,
    paddingVertical: 13,
  },
  endTripBtnText: {
    color: C.text,
    fontSize: 14,
    fontWeight: '700',
  },
});
