import React, { useState, useEffect, useCallback } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { SearchBar } from '../../src/components/forms/SearchBar';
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

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [buses, setBuses] = useState<Bus[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    setQuery(q);
    if (!q.trim()) { setBuses([]); setLines([]); setStops([]); return; }
    setIsLoading(true);
    try {
      const [b, l, s] = await Promise.all([
        BusService.list({ search: q }).then((r) => r.results.slice(0, 3)),
        LineService.list({ search: q }).then((r) => r.results.slice(0, 3)),
        StopService.list({ search: q }).then((r) => r.results.slice(0, 5)),
      ]);
      setBuses(b); setLines(l); setStops(s);
    } catch {} finally { setIsLoading(false); }
  }, []);

  const hasResults = buses.length > 0 || lines.length > 0 || stops.length > 0;

  return (
    <ScreenContainer scrollable>
      <AppBar title="Rechercher" variant="glass" showBack />
      <View className="px-4 pt-3 pb-2">
        <SearchBar placeholder="Bus, ligne, arrêt..." onSearch={search} />
      </View>
      {isLoading ? (
        <View className="px-4 gap-3">
          {[0, 1, 2].map((i) => <SkeletonLoader key={i} height={72} borderRadius={12} />)}
        </View>
      ) : !query ? (
        <View className="px-4 gap-4 mt-4">
          <SectionHeader title="Lignes populaires" />
          <Text className="text-text-secondary text-sm">Tapez pour rechercher des bus, lignes et arrêts.</Text>
        </View>
      ) : !hasResults ? (
        <EmptyState icon="magnify" title="Aucun résultat" message={`Aucun résultat pour "${query}"`} />
      ) : (
        <View className="px-4 gap-4 mt-2">
          {lines.length > 0 && (
            <View>
              <SectionHeader title="Lignes" />
              <View className="gap-2">
                {lines.map((l) => <LineCard key={l.id} line={l} onPress={() => router.push(`/(passenger)/line/${l.id}` as never)} />)}
              </View>
            </View>
          )}
          {stops.length > 0 && (
            <View>
              <SectionHeader title="Arrêts" />
              <View className="gap-2">
                {stops.map((s) => <StopCard key={s.id} stop={s} onPress={() => router.push(`/(passenger)/stop/${s.id}` as never)} />)}
              </View>
            </View>
          )}
          {buses.length > 0 && (
            <View>
              <SectionHeader title="Bus" />
              <View className="gap-2">
                {buses.map((b) => <BusCard key={b.id} bus={b} onPress={() => router.push(`/(passenger)/bus/${b.id}` as never)} />)}
              </View>
            </View>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}
