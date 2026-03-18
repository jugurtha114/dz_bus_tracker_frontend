import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { StatusBadge } from '../../../src/components/ui/StatusBadge';
import { SkeletonLoader } from '../../../src/components/ui/SkeletonLoader';
import apiClient from '../../../src/api/client';
import { ENDPOINTS } from '../../../src/api/endpoints';
import type { Trip } from '../../../src/types/trip.types';

const C = {
  bg: '#030D1A',
  text: '#F0F8FF',
  muted: '#64748b',
  primary: '#06B6D4',
  green: '#22C55E',
  amber: '#F59E0B',
  border: 'rgba(255,255,255,0.07)',
};

function formatDuration(seconds?: number): string {
  if (!seconds) return '--';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatTime(iso?: string): string {
  if (!iso) return '--';
  return new Date(iso).toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso?: string): string {
  if (!iso) return '--';
  return new Date(iso).toLocaleDateString('fr-DZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

interface StatBlockProps {
  icon: string;
  iconColor: string;
  label: string;
  value: string;
}

function StatBlock({ icon, iconColor, label, value }: StatBlockProps) {
  return (
    <View style={styles.statBlock}>
      <View style={[styles.statIcon, { backgroundColor: `${iconColor}15`, borderColor: `${iconColor}30` }]}>
        <MaterialCommunityIcons name={icon as never} size={20} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    apiClient
      .get(ENDPOINTS.TRACKING.TRIP_DETAIL(id))
      .then(({ data }) => setTrip(data))
      .catch(() => setError('Impossible de charger ce trajet.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <AppBar title="Détail du trajet" showBack variant="glass" />
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonLoader height={100} borderRadius={16} />
          <SkeletonLoader height={120} borderRadius={14} />
          <SkeletonLoader height={160} borderRadius={14} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !trip) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <AppBar title="Détail du trajet" showBack variant="glass" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32 }}>
          <MaterialCommunityIcons name="bus-alert" size={40} color={C.muted} />
          <Text style={{ color: C.muted, fontSize: 14, textAlign: 'center' }}>
            {error ?? 'Trajet introuvable'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCompleted = trip.status === 'completed';
  const isActive = trip.status === 'active';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Détail du trajet" showBack variant="glass" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero card ─────────────────────────────────────────────────── */}
        <GlassCard style={{ padding: 18, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View style={{ gap: 4, flex: 1 }}>
              <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                {formatDate(trip.started_at)}
              </Text>
              <Text style={{ color: C.text, fontWeight: '900', fontSize: 22, letterSpacing: -0.5 }}>
                {trip.line_details?.name ?? `Ligne ${trip.line_details?.code ?? '--'}`}
              </Text>
              {trip.line_details?.code && (
                <View style={{
                  alignSelf: 'flex-start',
                  backgroundColor: `${trip.line_details.color || C.primary}18`,
                  borderRadius: 6, borderWidth: 1.5,
                  borderColor: trip.line_details.color || C.primary,
                  paddingHorizontal: 10, paddingVertical: 3,
                }}>
                  <Text style={{ color: trip.line_details.color || C.primary, fontSize: 12, fontWeight: '800' }}>
                    L{trip.line_details.code}
                  </Text>
                </View>
              )}
            </View>
            <StatusBadge status={trip.status as any} />
          </View>

          {/* Bus info */}
          {trip.bus_details && (
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              backgroundColor: 'rgba(6,182,212,0.06)',
              borderRadius: 10, borderWidth: 1, borderColor: 'rgba(6,182,212,0.15)',
              padding: 10,
            }}>
              <MaterialCommunityIcons name="bus" size={18} color={C.primary} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.text, fontWeight: '700', fontSize: 14 }}>
                  {trip.bus_details.license_plate}
                </Text>
                {trip.bus_details.model && (
                  <Text style={{ color: C.muted, fontSize: 12 }}>{trip.bus_details.model}</Text>
                )}
              </View>
            </View>
          )}
        </GlassCard>

        {/* ── Key stats grid ──────────────────────────────────────────────── */}
        <GlassCard variant="card" style={{ padding: 16 }}>
          <Text style={styles.sectionTitle}>Statistiques du trajet</Text>
          <View style={styles.statsRow}>
            <StatBlock
              icon="timer-outline"
              iconColor={C.primary}
              label="Durée"
              value={formatDuration(trip.duration_seconds)}
            />
            <View style={styles.statDivider} />
            <StatBlock
              icon="map-marker-distance"
              iconColor={C.green}
              label="Distance"
              value={trip.distance_km != null ? `${trip.distance_km.toFixed(1)} km` : '--'}
            />
            <View style={styles.statDivider} />
            <StatBlock
              icon="account-group-outline"
              iconColor={C.amber}
              label="Passagers"
              value={String(trip.passenger_count ?? 0)}
            />
          </View>
          {trip.max_passenger_count != null && trip.max_passenger_count > 0 && (
            <View style={{ marginTop: 12, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: C.muted, fontSize: 11, fontWeight: '600' }}>Taux de remplissage</Text>
                <Text style={{ color: C.primary, fontSize: 11, fontWeight: '700' }}>
                  {Math.round((trip.passenger_count / trip.max_passenger_count) * 100)}%
                </Text>
              </View>
              <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                <View style={{
                  height: '100%',
                  width: `${Math.min(100, Math.round((trip.passenger_count / trip.max_passenger_count) * 100))}%`,
                  backgroundColor: C.primary,
                  borderRadius: 3,
                }} />
              </View>
            </View>
          )}
        </GlassCard>

        {/* ── Timeline ───────────────────────────────────────────────────── */}
        <GlassCard variant="card" style={{ padding: 16, gap: 0 }}>
          <Text style={styles.sectionTitle}>Chronologie</Text>
          <View style={{ marginTop: 12, gap: 0 }}>
            {/* Start */}
            <View style={styles.timelineRow}>
              <View style={styles.timelineDotCol}>
                <View style={[styles.timelineDot, { backgroundColor: C.green, borderColor: `${C.green}40` }]} />
                <View style={styles.timelineLine} />
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTime}>{formatTime(trip.started_at)}</Text>
                <Text style={styles.timelineLabel}>Départ</Text>
              </View>
            </View>

            {/* Duration marker (if completed) */}
            {isCompleted && trip.duration_seconds && (
              <View style={styles.timelineRow}>
                <View style={styles.timelineDotCol}>
                  <View style={[styles.timelineDot, { backgroundColor: C.primary, borderColor: `${C.primary}40` }]} />
                  <View style={styles.timelineLine} />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTime}>{formatDuration(trip.duration_seconds)}</Text>
                  <Text style={styles.timelineLabel}>Durée totale</Text>
                </View>
              </View>
            )}

            {/* Active indicator */}
            {isActive && (
              <View style={styles.timelineRow}>
                <View style={styles.timelineDotCol}>
                  <View style={[styles.timelineDot, { backgroundColor: C.amber, borderColor: `${C.amber}40` }]} />
                  <View style={styles.timelineLine} />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineTime, { color: C.amber }]}>En cours</Text>
                  <Text style={styles.timelineLabel}>Trajet actif</Text>
                </View>
              </View>
            )}

            {/* End */}
            <View style={styles.timelineRow}>
              <View style={styles.timelineDotCol}>
                <View style={[styles.timelineDot, {
                  backgroundColor: trip.ended_at ? C.primary : 'rgba(255,255,255,0.15)',
                  borderColor: trip.ended_at ? `${C.primary}40` : 'rgba(255,255,255,0.1)',
                }]} />
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTime}>{formatTime(trip.ended_at)}</Text>
                <Text style={styles.timelineLabel}>Arrivée</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* ── Earnings card (if available) ───────────────────────────────── */}
        {trip.earnings != null && trip.earnings > 0 && (
          <GlassCard variant="primary" style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{
              width: 48, height: 48, borderRadius: 14,
              backgroundColor: 'rgba(34,197,94,0.15)',
              borderWidth: 1.5, borderColor: 'rgba(34,197,94,0.3)',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <MaterialCommunityIcons name="cash-multiple" size={24} color={C.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 }}>
                Revenus de ce trajet
              </Text>
              <Text style={{ color: C.green, fontSize: 26, fontWeight: '900', letterSpacing: -0.5 }}>
                {trip.earnings.toFixed(2)} DA
              </Text>
            </View>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  statBlock: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: C.text,
    fontWeight: '800',
    fontSize: 18,
    letterSpacing: -0.3,
  },
  statLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  // Timeline
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    minHeight: 52,
  },
  timelineDotCol: {
    alignItems: 'center',
    gap: 0,
    paddingTop: 2,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 24,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginTop: 3,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 12,
    gap: 2,
  },
  timelineTime: {
    color: C.text,
    fontWeight: '700',
    fontSize: 15,
  },
  timelineLabel: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '400',
  },
});
