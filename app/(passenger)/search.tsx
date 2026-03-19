import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { BusCard } from '../../src/components/cards/BusCard';
import { LineCard } from '../../src/components/cards/LineCard';
import { StopCard } from '../../src/components/cards/StopCard';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { BusService } from '../../src/services/bus.service';
import { LineService } from '../../src/services/line.service';
import { StopService } from '../../src/services/stop.service';
import { FavoriteStops, type FavoriteStopItem } from '../../src/utils/storage';
import type { Bus } from '../../src/types/bus.types';
import type { Line } from '../../src/types/line.types';
import type { Stop } from '../../src/types/stop.types';

const C = {
  bg: '#030D1A',
  text: '#F0F8FF',
  muted: '#64748b',
  primary: '#06B6D4',
  border: 'rgba(255,255,255,0.1)',
};

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [buses, setBuses] = useState<Bus[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [popularLines, setPopularLines] = useState<Line[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAllLines, setShowAllLines] = useState(false);
  const [allLines, setAllLines] = useState<Line[]>([]);
  const [nearbyStops, setNearbyStops] = useState<Array<Stop & { distance_m: number }> | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [activeBusesMode, setActiveBusesMode] = useState(false);
  const [linesMode, setLinesMode] = useState(false);
  const [favoriteStops, setFavoriteStops] = useState<FavoriteStopItem[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  // Reload favorites each time this screen gains focus (user may have toggled on stop detail screen)
  useFocusEffect(useCallback(() => {
    FavoriteStops.getAll().then(setFavoriteStops).catch(() => {});
  }, []));

  // Load popular lines on mount
  useEffect(() => {
    LineService.list({ page_size: 8, is_active: true })
      .then((r) => setPopularLines(r.results ?? []))
      .catch(() => {});
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setBuses([]); setLines([]); setStops([]); return; }
    setIsLoading(true);
    try {
      const [b, l, s] = await Promise.all([
        BusService.list({ search: q }).then((r) => (r.results ?? []).slice(0, 3)),
        LineService.list({ search: q }).then((r) => (r.results ?? []).slice(0, 4)),
        StopService.list({ search: q }).then((r) => (r.results ?? []).slice(0, 6)),
      ]);
      setBuses(b); setLines(l); setStops(s);
    } catch { /* ignore */ } finally { setIsLoading(false); }
  }, []);

  const handleChange = (text: string) => {
    setQuery(text);
    // Exit mode-based views when user starts typing
    setActiveBusesMode(false);
    setLinesMode(false);
    setShowAllLines(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(text), 350);
  };

  const handleClear = () => {
    setQuery('');
    setBuses([]); setLines([]); setStops([]);
    setShowAllLines(false); setAllLines([]);
    setActiveBusesMode(false); setLinesMode(false);
    inputRef.current?.focus();
  };

  const handleShowLines = useCallback(async () => {
    setLinesMode(true);
    setActiveBusesMode(false);
    setQuery('');
    setIsLoading(true);
    try {
      const r = await LineService.list({ page_size: 50, is_active: true });
      setLines(r.results ?? []);
      setBuses([]); setStops([]);
    } catch { /* ignore */ } finally {
      setIsLoading(false);
    }
  }, []);

  const handleActiveBuses = useCallback(async () => {
    setActiveBusesMode(true);
    setQuery('');
    setIsLoading(true);
    try {
      const result = await BusService.getActive();
      setBuses(result.slice(0, 20));
      setLines([]);
      setStops([]);
    } catch { /* ignore */ } finally {
      setIsLoading(false);
    }
  }, []);

  const handleNearbyStops = async () => {
    setIsLocating(true);
    setNearbyStops(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;
      const stops = await StopService.getNearby(latitude, longitude, 1);
      const arr = Array.isArray(stops) ? stops : ((stops as any)?.results ?? []);
      const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371000;
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      };
      const sorted = arr
        .map((s: Stop) => ({ ...s, distance_m: s.distance_m ?? haversine(latitude, longitude, s.latitude ?? 0, s.longitude ?? 0) }))
        .sort((a: Stop & { distance_m: number }, b: Stop & { distance_m: number }) => a.distance_m - b.distance_m)
        .slice(0, 10);
      setNearbyStops(sorted);
    } catch { /* ignore */ } finally {
      setIsLocating(false);
    }
  };

  const handleShowAllLines = () => {
    setShowAllLines(true);
    LineService.list({ search: query, page_size: 50 })
      .then((r) => setAllLines(r.results ?? []))
      .catch(() => {});
  };

  const hasResults = buses.length > 0 || lines.length > 0 || stops.length > 0;
  const showResults = hasResults || activeBusesMode || linesMode;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      {/* Search bar header */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
          hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
          accessibilityLabel="Retour"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={C.text} />
        </TouchableOpacity>

        <View style={{
          flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
          backgroundColor: 'rgba(6,15,30,0.9)',
          borderWidth: 1.5, borderColor: query ? 'rgba(6,182,212,0.45)' : C.border,
          borderRadius: 13, paddingHorizontal: 14, paddingVertical: 10,
        }}>
          <MaterialCommunityIcons name="magnify" size={18} color={query ? C.primary : '#475569'} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={handleChange}
            placeholder="Bus, ligne, arrêt..."
            placeholderTextColor="#334155"
            style={{ flex: 1, color: C.text, fontSize: 15, padding: 0, margin: 0 }}
            autoFocus
            returnKeyType="search"
            onSubmitEditing={() => doSearch(query)}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear} accessibilityLabel="Effacer" accessibilityRole="button" hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}>
              <MaterialCommunityIcons name="close-circle" size={16} color="#475569" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={{ gap: 10, paddingTop: 4 }}>
            {[0, 1, 2, 3].map((i) => <SkeletonLoader key={i} height={76} borderRadius={12} />)}
          </View>
        ) : !query && !activeBusesMode && !linesMode ? (
          /* ── No query: show popular lines ── */
          <View style={{ gap: 14 }}>
            {/* Quick filter chips */}
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {['Bus actifs', 'Arrêts proches', 'Lignes', 'Perturbations'].map((chip) => (
                <TouchableOpacity
                  key={chip}
                  onPress={() => {
                    if (chip === 'Perturbations') router.push('/(passenger)/disruptions' as never);
                    else if (chip === 'Arrêts proches') handleNearbyStops();
                    else if (chip === 'Bus actifs') handleActiveBuses();
                    else if (chip === 'Lignes') handleShowLines();
                    else handleChange(chip);
                  }}
                  style={{
                    backgroundColor: 'rgba(6,182,212,0.08)', borderRadius: 20,
                    borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                    paddingHorizontal: 14, paddingVertical: 11,
                    minHeight: 44, justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: C.primary, fontSize: 13, fontWeight: '600' }}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Nearby stops section */}
            {isLocating && (
              <View style={{ alignItems: 'center', padding: 20, gap: 8 }}>
                <ActivityIndicator color={C.primary} />
                <Text style={{ color: C.muted, fontSize: 12 }}>Localisation en cours...</Text>
              </View>
            )}
            {nearbyStops && nearbyStops.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader title={`Arrêts proches (${nearbyStops.length})`} />
                {nearbyStops.map((s) => (
                  <StopCard
                    key={s.id}
                    stop={s}
                    onPress={() => router.push(`/(passenger)/stop/${s.id}` as never)}
                    distance={s.distance_m}
                  />
                ))}
              </View>
            )}
            {nearbyStops && nearbyStops.length === 0 && !isLocating && (
              <View style={{ alignItems: 'center', padding: 20, gap: 8 }}>
                <MaterialCommunityIcons name="map-marker-off" size={28} color={C.muted} />
                <Text style={{ color: C.muted, fontSize: 13 }}>Aucun arrêt trouvé à proximité</Text>
              </View>
            )}

            {/* Favorite stops */}
            {favoriteStops.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader title={`Favoris (${favoriteStops.length})`} />
                {favoriteStops.map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    onPress={() => router.push(`/(passenger)/stop/${s.id}` as never)}
                    activeOpacity={0.8}
                  >
                    <GlassCard style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <View style={{
                        width: 36, height: 36, borderRadius: 10,
                        backgroundColor: 'rgba(245,158,11,0.10)',
                        borderWidth: 1, borderColor: 'rgba(245,158,11,0.25)',
                        alignItems: 'center', justifyContent: 'center',
                      }}>
                        <MaterialCommunityIcons name="heart" size={17} color="#F59E0B" />
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={{ color: C.text, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>{s.name}</Text>
                        {s.address && (
                          <Text style={{ color: C.muted, fontSize: 11 }} numberOfLines={1}>{s.address}</Text>
                        )}
                      </View>
                      {s.code && (
                        <View style={{
                          backgroundColor: 'rgba(6,182,212,0.10)', borderRadius: 6,
                          borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                          paddingHorizontal: 7, paddingVertical: 3,
                        }}>
                          <Text style={{ color: C.primary, fontSize: 10, fontWeight: '800' }}>{s.code}</Text>
                        </View>
                      )}
                      <MaterialCommunityIcons name="chevron-right" size={16} color="#334155" />
                    </GlassCard>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {popularLines.length > 0 && (
              <View style={{ gap: 10 }}>
                <SectionHeader title="Lignes disponibles" />
                {popularLines.map((l) => (
                  <LineCard
                    key={l.id}
                    line={l}
                    onPress={() => router.push(`/(passenger)/line/${l.id}` as never)}
                  />
                ))}
              </View>
            )}
          </View>
        ) : !showResults ? (
          <EmptyState
            icon="magnify"
            title="Aucun résultat"
            message={activeBusesMode ? 'Aucun bus actif en ce moment.' : linesMode ? 'Aucune ligne active.' : `Aucun résultat pour "${query}"`}
          />
        ) : (
          /* ── Search results / Active buses / Lines mode ── */
          <View style={{ gap: 16, paddingTop: 4 }}>
            {!isLoading && !hasResults && (
              <EmptyState
                icon="magnify"
                title="Aucun résultat"
                message={activeBusesMode ? 'Aucun bus actif en ce moment.' : linesMode ? 'Aucune ligne active.' : `Aucun résultat pour "${query}"`}
              />
            )}
            {activeBusesMode && buses.length > 0 && (
              <SectionHeader title={`Bus actifs (${buses.length})`} />
            )}
            {lines.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader
                  title={showAllLines ? `Lignes (${allLines.length})` : `Lignes (${lines.length})`}
                  action={!showAllLines ? { label: 'Tout voir', onPress: handleShowAllLines } : undefined}
                />
                {(showAllLines ? allLines : lines).map((l) => (
                  <LineCard key={l.id} line={l} onPress={() => router.push(`/(passenger)/line/${l.id}` as never)} />
                ))}
              </View>
            )}
            {stops.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader title={`Arrêts (${stops.length})`} />
                {stops.map((s) => (
                  <StopCard key={s.id} stop={s} onPress={() => router.push(`/(passenger)/stop/${s.id}` as never)} />
                ))}
              </View>
            )}
            {buses.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader title={`Bus (${buses.length})`} />
                {buses.map((b) => (
                  <BusCard key={b.id} bus={b} onPress={() => router.push(`/(passenger)/bus/${b.id}` as never)} />
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
