import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { BusCard } from '../../../src/components/cards/BusCard';
import { PrimaryButton } from '../../../src/components/ui/PrimaryButton';
import { SkeletonLoader } from '../../../src/components/ui/SkeletonLoader';
import { StopService } from '../../../src/services/stop.service';
import { LineService } from '../../../src/services/line.service';
import { FavoriteStops } from '../../../src/utils/storage';
import apiClient from '../../../src/api/client';
import { ENDPOINTS } from '../../../src/api/endpoints';
import type { Stop } from '../../../src/types/stop.types';
import type { Bus } from '../../../src/types/bus.types';
import type { Line } from '../../../src/types/line.types';

interface WaitingReport {
  id: string;
  reported_count: number;
  created_at: string;  // backend field name (no reported_at)
  verification_status: 'pending' | 'correct' | 'incorrect' | 'partially_correct';
}

const C = {
  bg: '#030D1A',
  text: '#F0F8FF',
  muted: '#64748b',
  primary: '#06B6D4',
  border: 'rgba(255,255,255,0.07)',
  amber: '#F59E0B',
};

export default function StopDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [stop, setStop] = useState<Stop | null>(null);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [waitingReports, setWaitingReports] = useState<WaitingReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const load = useCallback((refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(true);
    Promise.allSettled([
      StopService.getById(id).then(setStop),
      StopService.getBusesAtStop(id).then(setBuses),
      apiClient
        .get(ENDPOINTS.TRACKING.WAITING_REPORTS, { params: { stop_id: id, page_size: 5, ordering: '-created_at' } })
        .then(({ data }) => setWaitingReports((data?.results ?? data ?? []).slice(0, 5)))
        .catch(() => {}),
    ]).finally(() => { setIsLoading(false); setIsRefreshing(false); });
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Load favorite state
  useEffect(() => {
    FavoriteStops.isFavorite(id).then(setIsFav).catch(() => {});
  }, [id]);

  const handleToggleFav = useCallback(async () => {
    if (!stop) return;
    const added = await FavoriteStops.toggle({ id, name: stop.name, code: stop.code, address: stop.address });
    setIsFav(added);
  }, [id, stop]);

  // Load lines for this stop — use list endpoint to avoid N×2 API calls from getById
  useEffect(() => {
    if (!stop?.lines?.length) return;
    LineService.list({ stop_id: id, page_size: 10 })
      .then((res) => setLines(res.results ?? []))
      .catch(() => {
        // Fallback: individual detail calls (no extra stops fetch)
        Promise.allSettled(
          stop.lines.slice(0, 5).map((lineId) =>
            apiClient.get(ENDPOINTS.LINES.DETAIL(lineId)).then((r) => r.data)
          )
        ).then((results) => {
          setLines(results.filter((r) => r.status === 'fulfilled').map((r) => (r as any).value));
        });
      });
  }, [id, stop?.lines]);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <AppBar title="Arrêt" showBack variant="glass" />
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonLoader height={130} borderRadius={16} />
          <SkeletonLoader height={80} borderRadius={14} />
          <SkeletonLoader height={180} borderRadius={14} />
        </View>
      </SafeAreaView>
    );
  }

  if (!stop) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Arrêt" showBack variant="glass" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.muted }}>Arrêt introuvable</Text>
      </View>
    </SafeAreaView>
  );

  const waitingCount = stop.waiting_count ?? 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar
        title={stop.name}
        showBack
        variant="glass"
        actions={[{
          icon: isFav ? 'heart' : 'heart-outline',
          color: isFav ? '#F59E0B' : undefined,
          onPress: handleToggleFav,
          accessibilityLabel: isFav ? 'Retirer des favoris' : 'Ajouter aux favoris',
        }]}
      />

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => load(true)} tintColor={C.primary} colors={[C.primary]} />}
      >

        {/* Hero card */}
        <GlassCard style={{ padding: 18, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{
              width: 56, height: 56, borderRadius: 16,
              backgroundColor: 'rgba(6,182,212,0.12)',
              borderWidth: 2, borderColor: 'rgba(6,182,212,0.3)',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <MaterialCommunityIcons name="map-marker" size={26} color={C.primary} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: C.text, fontWeight: '900', fontSize: 18 }}>{stop.name}</Text>
              {stop.code && (
                <View style={{
                  backgroundColor: 'rgba(6,182,212,0.1)', borderRadius: 6,
                  borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)',
                  paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start',
                }}>
                  <Text style={{ color: C.primary, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 }}>{stop.code}</Text>
                </View>
              )}
              {stop.address && (
                <Text style={{ color: C.muted, fontSize: 12 }} numberOfLines={1}>{stop.address}</Text>
              )}
            </View>
          </View>

          {/* Waiting count row */}
          {waitingCount > 0 && (
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              backgroundColor: 'rgba(245,158,11,0.08)',
              borderRadius: 10, borderWidth: 1, borderColor: 'rgba(245,158,11,0.2)',
              padding: 10,
            }}>
              <MaterialCommunityIcons name="account-group" size={18} color={C.amber} />
              <Text style={{ color: C.amber, fontWeight: '700', fontSize: 13, flex: 1 }}>
                {waitingCount} personne{waitingCount > 1 ? 's' : ''} en attente
              </Text>
              <Text style={{ color: C.muted, fontSize: 10 }}>Signalé récemment</Text>
            </View>
          )}
        </GlassCard>

        {/* Lines serving this stop */}
        {lines.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Lignes desservant cet arrêt
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {lines.map((line) => (
                <TouchableOpacity
                  key={line.id}
                  onPress={() => router.push(`/(passenger)/line/${line.id}` as never)}
                  hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }}
                  style={{
                    backgroundColor: `${line.color || C.primary}15`,
                    borderRadius: 10, borderWidth: 1.5,
                    borderColor: line.color || C.primary,
                    paddingHorizontal: 12, paddingVertical: 6,
                    flexDirection: 'row', alignItems: 'center', gap: 6,
                  }}
                  accessibilityLabel={`Ligne ${line.code}`}
                  accessibilityRole="button"
                >
                  <Text style={{ color: line.color || C.primary, fontSize: 13, fontWeight: '800', letterSpacing: 0.3 }}>
                    L{line.code}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={12} color={line.color || C.primary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Buses at this stop */}
        {buses.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              {buses.length} bus à cet arrêt
            </Text>
            {buses.map((b) => (
              <BusCard
                key={b.id}
                bus={b}
                onPress={() => router.push(`/(passenger)/bus/${b.id}` as never)}
              />
            ))}
          </View>
        )}

        {buses.length === 0 && !isLoading && (
          <GlassCard style={{ padding: 20, alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons name="bus-clock" size={28} color="#334155" />
            <Text style={{ color: C.muted, fontSize: 13, textAlign: 'center' }}>
              Aucun bus présent à cet arrêt pour le moment
            </Text>
          </GlassCard>
        )}

        {/* Recent waiting count reports from community */}
        {waitingReports.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Signalements récents
            </Text>
            {waitingReports.map((r) => (
              <GlassCard key={r.id} style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{
                  width: 40, height: 40, borderRadius: 10,
                  backgroundColor: 'rgba(245,158,11,0.08)',
                  borderWidth: 1, borderColor: 'rgba(245,158,11,0.2)',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ color: C.amber, fontSize: 16, fontWeight: '800' }}>{r.reported_count}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: C.text, fontWeight: '600', fontSize: 13 }}>
                    {r.reported_count} personne{r.reported_count > 1 ? 's' : ''} en attente
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 11 }}>
                    {new Date(r.created_at).toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' })}
                    {' · '}
                    {r.verification_status === 'correct' ? '✓ Vérifié' : r.verification_status === 'incorrect' ? 'Non vérifié' : 'En attente'}
                  </Text>
                </View>
                {r.verification_status === 'correct' && (
                  <MaterialCommunityIcons name="check-circle" size={16} color="#22C55E" />
                )}
              </GlassCard>
            ))}
          </View>
        )}

        {/* Report button */}
        <PrimaryButton
          label="Signaler l'attente"
          onPress={() => router.push({ pathname: '/(passenger)/waiting-report', params: { stopId: id, stopName: stop.name } } as never)}
          icon="account-group"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
