import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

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
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(text), 350);
  };

  const handleClear = () => {
    setQuery('');
    setBuses([]); setLines([]); setStops([]);
    inputRef.current?.focus();
  };

  const hasResults = buses.length > 0 || lines.length > 0 || stops.length > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      {/* Search bar header */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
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
            <TouchableOpacity onPress={handleClear} accessibilityLabel="Effacer" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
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
        ) : !query ? (
          /* ── No query: show popular lines ── */
          <View style={{ gap: 14 }}>
            {/* Quick filter chips */}
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {['Bus actifs', 'Arrêts proches', 'Lignes', 'Perturbations'].map((chip) => (
                <TouchableOpacity
                  key={chip}
                  onPress={() => {
                    if (chip === 'Perturbations') router.push('/(passenger)/disruptions' as never);
                    else if (chip === 'Arrêts proches') handleChange('');
                    else handleChange(chip === 'Bus actifs' ? '' : chip);
                  }}
                  style={{
                    backgroundColor: 'rgba(6,182,212,0.08)', borderRadius: 20,
                    borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                    paddingHorizontal: 14, paddingVertical: 7,
                  }}
                >
                  <Text style={{ color: C.primary, fontSize: 13, fontWeight: '600' }}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </View>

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
        ) : !hasResults ? (
          <EmptyState
            icon="magnify"
            title="Aucun résultat"
            message={`Aucun résultat pour "${query}"`}
          />
        ) : (
          /* ── Search results ── */
          <View style={{ gap: 16, paddingTop: 4 }}>
            {lines.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader
                  title={`Lignes (${lines.length})`}
                  action={{ label: 'Tout voir', onPress: () => {} }}
                />
                {lines.map((l) => (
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
