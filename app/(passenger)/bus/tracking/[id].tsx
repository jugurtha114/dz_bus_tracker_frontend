import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../../../src/components/ui/AppBar';
import { GlassCard } from '../../../../src/components/ui/GlassCard';
import { MapWrapper } from '../../../../src/components/map/MapWrapper';
import { useBusesStore } from '../../../../src/stores/buses.store';
import { useLinesStore } from '../../../../src/stores/lines.store';
import { useLocation } from '../../../../src/hooks/useLocation';
import { wsService } from '../../../../src/services/websocket.service';
import { LineService } from '../../../../src/services/line.service';
import { BusService } from '../../../../src/services/bus.service';
import type { Stop } from '../../../../src/types/stop.types';

// ---------------------------------------------------------------------------
// Haversine distance in km
// ---------------------------------------------------------------------------
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ---------------------------------------------------------------------------
// Live status bar (animated blinking dot)
// ---------------------------------------------------------------------------
function LiveIndicator() {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Animated.View style={{
        width: 6, height: 6, borderRadius: 3,
        backgroundColor: '#10B981', opacity,
      }} />
      <Text style={{ color: '#10B981', fontSize: 11, fontWeight: '700', letterSpacing: 0.3 }}>EN DIRECT</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Stop row in the upcoming stops list
// ---------------------------------------------------------------------------
interface StopRowProps {
  stop: Stop;
  seq: number;
  isNext: boolean;
  distKm: number;
  etaMin: number;
  userDistKm?: number | null; // user's walking distance to this stop
}
function StopRow({ stop, seq, isNext, distKm, etaMin, userDistKm }: StopRowProps) {
  const C = {
    primary: '#06B6D4',
    success: '#10B981',
    text: '#F0F8FF',
    muted: '#64748b',
    border: 'rgba(255,255,255,0.07)',
  };

  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', gap: 12,
      paddingVertical: 10, paddingHorizontal: 2,
      opacity: isNext ? 1 : 0.7,
    }}>
      {/* Sequence dot */}
      <View style={{ alignItems: 'center', width: 32 }}>
        <View style={{
          width: isNext ? 28 : 22, height: isNext ? 28 : 22,
          borderRadius: isNext ? 8 : 11,
          backgroundColor: isNext ? C.primary : 'rgba(255,255,255,0.06)',
          borderWidth: 1.5,
          borderColor: isNext ? C.primary : 'rgba(255,255,255,0.12)',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{ color: isNext ? '#030D1A' : C.muted, fontSize: 10, fontWeight: '800' }}>{seq}</Text>
        </View>
      </View>

      {/* Stop info */}
      <View style={{ flex: 1 }}>
        <Text style={{ color: isNext ? C.text : C.muted, fontWeight: isNext ? '700' : '500', fontSize: 13 }}
          numberOfLines={1}>
          {stop.name}
        </Text>
        {isNext && userDistKm != null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
            <MaterialCommunityIcons name="walk" size={10} color="#10B981" />
            <Text style={{ color: '#10B981', fontSize: 10, fontWeight: '600' }}>
              {userDistKm < 1 ? `${Math.round(userDistKm * 1000)} m de vous` : `${userDistKm.toFixed(1)} km de vous`}
            </Text>
          </View>
        )}
        {stop.code && !isNext && (
          <Text style={{ color: '#334155', fontSize: 10, marginTop: 1 }}>{stop.code}</Text>
        )}
      </View>

      {/* ETA + bus distance */}
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <View style={{
          backgroundColor: isNext ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0.04)',
          borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
          borderWidth: 1,
          borderColor: isNext ? 'rgba(6,182,212,0.3)' : 'rgba(255,255,255,0.08)',
        }}>
          <Text style={{ color: isNext ? C.primary : C.muted, fontSize: 11, fontWeight: '700' }}>
            {etaMin < 1 ? '< 1' : Math.round(etaMin)} min
          </Text>
        </View>
        <Text style={{ color: '#334155', fontSize: 10 }}>
          {distKm < 1 ? `${Math.round(distKm * 1000)} m` : `${distKm.toFixed(1)} km`}
        </Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
export default function BusTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const bus = useBusesStore((s) => s.getBus(id));
  const buses = useMemo(() => (bus ? [bus] : []), [bus]);

  const getLine = useLinesStore((s) => s.getLine);
  const setLines = useLinesStore((s) => s.setLines);
  const setStops = useLinesStore((s) => s.setStops);
  const storeLines = useLinesStore((s) => s.lines);
  const allStops = useLinesStore((s) => s.stops);

  const { location: userLocation } = useLocation({ watch: false });
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [isFetchingBus, setIsFetchingBus] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  // Fetch bus from API if not yet in store (direct link / cold start)
  useEffect(() => {
    if (bus || isFetchingBus) return;
    setIsFetchingBus(true);
    setFetchError(false);
    BusService.getById(id)
      .then((fetched) => {
        // Insert into store so store-derived selectors pick it up
        useBusesStore.getState().setBuses([
          ...Array.from(useBusesStore.getState().buses.values()),
          fetched,
        ]);
      })
      .catch(() => { setFetchError(true); })
      .finally(() => setIsFetchingBus(false));
  }, [id, bus]);

  // Subscribe to bus's line for real-time updates
  useEffect(() => {
    if (!bus?.current_line) return;
    wsService.subscribeToLine(bus.current_line);
    return () => {
      if (bus?.current_line) wsService.unsubscribeFromLine(bus.current_line!);
    };
  }, [bus?.current_line]);

  // Fetch line detail (with stops) if not in store — handles online mode where store is empty
  useEffect(() => {
    const lineId = bus?.current_line;
    if (!lineId) return;
    if (storeLines.some((l) => l.id === lineId) && allStops.length > 0) return;
    LineService.getById(lineId).then((detail) => {
      const stops = detail.stops_details.filter((s) => s.latitude != null && s.longitude != null);
      if (stops.length > 0) setStops(stops);
      setLines([...storeLines.filter((l) => l.id !== lineId), detail]);
    }).catch(() => {});
  }, [bus?.current_line, storeLines, allStops.length]);

  // Build route coords and stop list from the bus's current line
  const { routeCoords, lineStops, line } = useMemo(() => {
    if (!bus?.current_line) return { routeCoords: undefined, lineStops: undefined, line: undefined };
    const line = getLine(bus.current_line);
    if (!line) return { routeCoords: undefined, lineStops: undefined, line: undefined };

    // line.stops is null when backend didn't receive ?expand_stops=true.
    // Fall back to allStops (populated from LineService.getById stops_details fetch).
    const resolved: Stop[] = (line.stops?.length
      ? line.stops
          .map((stopId) => allStops.find((s) => s.id === stopId))
          .filter((s): s is Stop => !!s && s.latitude != null && s.longitude != null)
      : allStops.filter((s): s is Stop => s.latitude != null && s.longitude != null));

    if (resolved.length < 2) return { routeCoords: undefined, lineStops: undefined, line };
    const coords: [number, number][] = resolved.map((s) => [s.latitude, s.longitude]);
    return { routeCoords: coords, lineStops: resolved, line };
  }, [bus?.current_line, getLine, allStops]);

  type StopWithEta = { stop: Stop; distKm: number; etaMin: number; userDistKm: number | null };

  // Compute per-stop distances and ETAs from bus position
  const stopsWithEta = useMemo<StopWithEta[]>(() => {
    if (!lineStops || !bus?.latitude || !bus?.longitude) {
      return (lineStops ?? []).map((stop) => ({ stop, distKm: 0, etaMin: 0, userDistKm: null }));
    }
    const busLat = bus.latitude!;
    const busLng = bus.longitude!;
    const spd = bus.speed;
    const speedKmh = spd != null && spd > 2 ? spd : 30;

    const userLat = userLocation?.latitude ?? null;
    const userLng = userLocation?.longitude ?? null;

    return lineStops.map((stop) => {
      const distKm = haversineKm(busLat, busLng, stop.latitude, stop.longitude);
      const etaMin = (distKm / speedKmh) * 60;
      const userDistKm = userLat != null && userLng != null
        ? haversineKm(userLat, userLng, stop.latitude, stop.longitude)
        : null;
      return { stop, distKm, etaMin, userDistKm };
    });
  }, [lineStops, bus?.latitude, bus?.longitude, bus?.speed, userLocation]);

  // Find the "next" stop — closest one (lowest distance)
  const nextStopIdx = useMemo(() => {
    if (!stopsWithEta.length) return 0;
    let minDist = Infinity;
    let minIdx = 0;
    stopsWithEta.forEach((item, i) => {
      if (item.distKm < minDist) { minDist = item.distKm; minIdx = i; }
    });
    return minIdx;
  }, [stopsWithEta]);

  const distanceToUser = useMemo(() => {
    if (!userLocation || !bus?.latitude || !bus?.longitude) return null;
    return haversineKm(userLocation.latitude, userLocation.longitude, bus.latitude, bus.longitude);
  }, [userLocation, bus?.latitude, bus?.longitude]);

  // Bus direction relative to user: approaching or moving away
  const prevDistRef = useRef<number | null>(null);
  const [busApproaching, setBusApproaching] = useState<boolean | null>(null);
  useEffect(() => {
    if (distanceToUser == null) return;
    if (prevDistRef.current !== null) {
      const delta = distanceToUser - prevDistRef.current;
      // Only update if meaningful change (> 5m) to avoid jitter
      if (Math.abs(delta) > 0.005) {
        setBusApproaching(delta < 0);
      }
    }
    prevDistRef.current = distanceToUser;
  }, [distanceToUser]);

  const occupancyRatio = bus && bus.capacity > 0 ? (bus.passenger_count ?? 0) / bus.capacity : 0;
  const occColor = occupancyRatio >= 0.8 ? '#EF4444' : occupancyRatio >= 0.5 ? '#F59E0B' : '#06B6D4';

  const C = {
    bg: '#030D1A',
    card: 'rgba(6,15,30,0.96)',
    primary: '#06B6D4',
    border: 'rgba(6,182,212,0.2)',
    text: '#F0F8FF',
    muted: '#64748b',
  };

  if (!bus && isFetchingBus) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <ActivityIndicator color={C.primary} size="large" />
        <Text style={{ color: C.muted, fontSize: 13 }}>Chargement du suivi...</Text>
      </View>
    );
  }

  if (!bus && fetchError) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 }}>
        <MaterialCommunityIcons name="bus-alert" size={48} color="#EF4444" />
        <Text style={{ color: C.text, fontSize: 18, fontWeight: '700', textAlign: 'center' }}>Bus introuvable</Text>
        <Text style={{ color: C.muted, fontSize: 13, textAlign: 'center' }}>
          Impossible de charger les informations de ce bus. Il est peut-être hors ligne ou n'existe plus.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityLabel="Retour"
          accessibilityRole="button"
          style={{ backgroundColor: C.primary, borderRadius: 12, paddingHorizontal: 24, minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={{ color: C.bg, fontWeight: '700', fontSize: 15 }}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Map fills entire screen */}
      <MapWrapper
        buses={buses as any}
        onBusPress={() => {}}
        style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        routeCoords={routeCoords}
        stops={lineStops}
        userLocation={userLocation}
        showUserLocation={!!userLocation}
        followBusId={id}
        selectedBusId={id}
      />

      {/* AppBar overlay */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1000 }}>
        <SafeAreaView edges={['top']}>
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 10,
            paddingHorizontal: 16, paddingVertical: 10,
          }}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
              style={{
                width: 40, height: 40, borderRadius: 12,
                backgroundColor: 'rgba(6,15,30,0.85)',
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center', justifyContent: 'center',
              }}
              accessibilityLabel="Retour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="arrow-left" size={20} color="#F0F8FF" />
            </TouchableOpacity>

            <View style={{
              flex: 1,
              backgroundColor: 'rgba(6,15,30,0.88)',
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
              borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9,
            }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 14, letterSpacing: 0.5 }}>
                {bus?.license_plate ?? 'Bus'}{line ? ` · L${line.code}` : ''}
              </Text>
              <Text style={{ color: C.muted, fontSize: 11, marginTop: 1 }}>
                {line?.name ?? 'Suivi en temps réel'}
              </Text>
            </View>

            <LiveIndicator />
          </View>
        </SafeAreaView>
      </View>

      {/* Bottom info panel */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1000,
        backgroundColor: C.card,
        borderTopWidth: 1, borderTopColor: C.border,
        borderTopLeftRadius: 20, borderTopRightRadius: 20,
      }}>
        {/* Drag handle */}
        <TouchableOpacity
          onPress={() => setPanelExpanded((e) => !e)}
          hitSlop={{ top: 14, bottom: 14, left: 60, right: 60 }}
          style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 4 }}
          accessibilityLabel={panelExpanded ? 'Réduire le panneau' : 'Agrandir le panneau'}
          accessibilityRole="button"
        >
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        </TouchableOpacity>

        {/* Stats row */}
        {bus && (
          <View style={{ paddingHorizontal: 16, paddingBottom: panelExpanded ? 8 : 16, gap: 10 }}>
            {/* Live stats row */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {/* Speed */}
              <GlassCard style={{ flex: 1, padding: 10, gap: 2, alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
                  <Text style={{ color: C.primary, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                    {Math.round(bus.speed ?? 0)}
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 10 }}>km/h</Text>
                </View>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 }}>Vitesse</Text>
              </GlassCard>

              {/* Occupancy */}
              <GlassCard style={{ flex: 1, padding: 10, gap: 2, alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
                  <Text style={{ color: occColor, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                    {bus.passenger_count ?? 0}
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 10 }}>/{bus.capacity}</Text>
                </View>
                <Text style={{ color: C.muted, fontSize: 9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 }}>Passagers</Text>
              </GlassCard>

              {/* Distance from user + direction */}
              {distanceToUser != null && (
                <GlassCard style={{ flex: 1, padding: 10, gap: 2, alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
                    <Text style={{ color: busApproaching === true ? '#10B981' : busApproaching === false ? '#F59E0B' : '#10B981', fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                      {distanceToUser < 1 ? Math.round(distanceToUser * 1000) : distanceToUser.toFixed(1)}
                    </Text>
                    <Text style={{ color: C.muted, fontSize: 10 }}>{distanceToUser < 1 ? 'm' : 'km'}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    {busApproaching !== null && (
                      <MaterialCommunityIcons
                        name={busApproaching ? 'arrow-down-bold' : 'arrow-up-bold'}
                        size={10}
                        color={busApproaching ? '#10B981' : '#F59E0B'}
                      />
                    )}
                    <Text style={{ color: C.muted, fontSize: 9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 }}>
                      {busApproaching === true ? 'Approche' : busApproaching === false ? 'S\'éloigne' : 'Distance'}
                    </Text>
                  </View>
                </GlassCard>
              )}
            </View>

            {/* Occupancy bar */}
            <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
              <View style={{ height: '100%', width: `${Math.min(occupancyRatio * 100, 100)}%`, backgroundColor: occColor, borderRadius: 2 }} />
            </View>
          </View>
        )}

        {/* Expanded: upcoming stops list */}
        {panelExpanded && stopsWithEta.length > 0 && (
          <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' }}>
            <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
              <Text style={{ color: C.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Arrêts à venir
              </Text>
            </View>
            <ScrollView
              style={{ maxHeight: 240 }}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: Platform.OS === 'ios' ? 24 : 16 }}
              showsVerticalScrollIndicator={false}
            >
              {stopsWithEta.map((item, idx) => (
                <StopRow
                  key={item.stop.id}
                  stop={item.stop}
                  seq={idx + 1}
                  isNext={idx === nextStopIdx}
                  distKm={item.distKm}
                  etaMin={item.etaMin}
                  userDistKm={item.userDistKm}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Tap to expand hint */}
        {!panelExpanded && stopsWithEta.length > 0 && (
          <TouchableOpacity
            onPress={() => setPanelExpanded(true)}
            accessibilityLabel="Voir les arrêts à venir"
            accessibilityRole="button"
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
              gap: 6, paddingBottom: Platform.OS === 'ios' ? 20 : 12,
              minHeight: 44,
            }}
          >
            <MaterialCommunityIcons name="map-marker-path" size={13} color={C.muted} />
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '600' }}>
              {stopsWithEta.length} arrêts · Appuyer pour détails
            </Text>
            <MaterialCommunityIcons name="chevron-up" size={13} color={C.muted} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
