import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { useRouter } from 'expo-router';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import { DriverService } from '../../src/services/driver.service';
import type { DriverPerformance } from '../../src/types/driver.types';

// ─── Color constants ──────────────────────────────────────────────────────────
const C = {
  primary: '#06B6D4',
  bgUltra: '#030D1A',
  bgDark: '#060F1E',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
  amber: '#F59E0B',
  green: '#22C55E',
  glass: 'rgba(13, 31, 53, 0.80)',
  glassBorder: 'rgba(6, 182, 212, 0.18)',
} as const;

// ─── Derived performance state ────────────────────────────────────────────────
interface PerfState {
  score: number;           // 0-100 composite
  onTime: number;          // percentage 0-100
  safety: number;          // 0-10 (raw from API or derived)
  rating: number;          // 0-5 stars
  efficiency: number;      // percentage 0-100
  streak: number;          // days (placeholder)
  totalTrips: number;
  rank?: number;           // leaderboard rank
  weekData: WeekEntry[];   // real weekly bar chart data
}

function computeScore(perf: DriverPerformance | null): number {
  if (!perf) return 0;
  const onTime = Math.min(100, perf.on_time_percentage ?? 0);
  const safetyPct = Math.min(100, (perf.average_rating / 5) * 100);
  const efficiencyPct = Math.min(100, perf.total_passengers > 0
    ? Math.min(100, (perf.total_passengers / Math.max(1, perf.total_trips * 40)) * 100)
    : 50);
  return Math.round((onTime + safetyPct + efficiencyPct) / 3);
}

// ─── Circular Score Gauge ────────────────────────────────────────────────────
interface GaugeProps {
  score: number; // 0-100
}

function CircularGauge({ score }: GaugeProps) {
  const animValue = useRef(new Animated.Value(0)).current;
  const RADIUS = 70;
  const THICKNESS = 9;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: score / 100,
      duration: 900,
      useNativeDriver: false,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, [score, animValue]);

  const size = RADIUS * 2 + THICKNESS * 2;

  // Determine color band based on score
  const gaugeColor =
    score >= 80 ? C.primary :
    score >= 60 ? C.amber :
    C.danger;

  return (
    <View style={[styles.gaugeWrapper, { width: size, height: size }]}>
      {/* Track ring (dim) */}
      <View
        style={[
          styles.gaugeRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: THICKNESS,
            borderColor: 'rgba(255,255,255,0.06)',
          },
        ]}
      />
      {/* Progress ring — we simulate with two half-circle clips */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          { alignItems: 'center', justifyContent: 'center' },
        ]}
      >
        {/* Right half fill (0-50%) */}
        <View
          style={{
            position: 'absolute',
            width: size / 2,
            height: size,
            right: 0,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: THICKNESS,
              borderColor: score >= 50 ? gaugeColor : 'transparent',
              borderLeftColor: 'transparent',
            }}
          />
        </View>
        {/* Left half fill (50-100%) */}
        {score > 50 && (
          <View
            style={{
              position: 'absolute',
              width: size / 2,
              height: size,
              left: 0,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                position: 'absolute',
                right: 0,
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: THICKNESS,
                borderColor: gaugeColor,
                borderRightColor: 'transparent',
              }}
            />
          </View>
        )}
      </View>

      {/* Center content */}
      <View style={[StyleSheet.absoluteFillObject, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={[styles.gaugeScore, { color: gaugeColor }]}>{score}</Text>
        <Text style={styles.gaugeScoreUnit}>/100</Text>
      </View>
    </View>
  );
}

// ─── Stat mini-card ───────────────────────────────────────────────────────────
interface MiniStatProps {
  label: string;
  value: string;
  icon: string;
  iconColor?: string;
  subtext?: string;
}

function MiniStat({ label, value, icon, iconColor = C.primary, subtext }: MiniStatProps) {
  return (
    <GlassCard variant="card" style={styles.miniStatCard}>
      <View style={styles.miniStatIcon}>
        <MaterialCommunityIcons name={icon as never} size={18} color={iconColor} />
      </View>
      <Text style={styles.miniStatValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.miniStatLabel} numberOfLines={1}>{label}</Text>
      {subtext ? <Text style={styles.miniStatSub} numberOfLines={1}>{subtext}</Text> : null}
    </GlassCard>
  );
}

// ─── Weekly bar chart (real data) ────────────────────────────────────────────
const DAY_LABELS = ['D', 'L', 'M', 'Me', 'J', 'V', 'S'];

interface WeekEntry { day: string; trips: number }

interface WeeklyChartProps {
  weekData: WeekEntry[];
}

function WeeklyChart({ weekData }: WeeklyChartProps) {
  const weekMax = Math.max(...weekData.map((d) => d.trips), 1);
  const total = weekData.reduce((s, d) => s + d.trips, 0);
  return (
    <GlassCard variant="card" style={styles.weeklyCard}>
      <View style={styles.weeklyHeader}>
        <Text style={styles.weeklyTitle}>Trajets cette semaine</Text>
        <Text style={styles.weeklyTotal}>{total} trajet{total !== 1 ? 's' : ''}</Text>
      </View>
      <View style={styles.barsRow}>
        {weekData.map((d) => {
          const ratio = d.trips / weekMax;
          return (
            <View key={d.day} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${Math.round(ratio * 100)}%` as never },
                  ]}
                />
              </View>
              <Text style={styles.barDay}>{d.day}</Text>
            </View>
          );
        })}
      </View>
    </GlassCard>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function DriverPerformanceScreen() {
  const router = useRouter();
  const [state, setState] = useState<PerfState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [profileRes, perfRes, tripsRes, recentTripsRes] = await Promise.allSettled([
          DriverService.getMyProfile(),
          apiClient.get(ENDPOINTS.DRIVERS.PERFORMANCE),
          apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?page_size=1`),
          apiClient.get(`${ENDPOINTS.TRACKING.TRIPS}?page_size=50&ordering=-started_at`),
        ]);

        if (cancelled) return;

        const driver = profileRes.status === 'fulfilled' ? profileRes.value : null;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const perfRaw: any =
          perfRes.status === 'fulfilled'
            ? Array.isArray(perfRes.value.data)
              ? perfRes.value.data[0]
              : (perfRes.value.data?.results?.[0] ?? perfRes.value.data)
            : null;

        const totalTrips =
          tripsRes.status === 'fulfilled'
            ? (tripsRes.value.data?.count ?? 0)
            : 0;

        // Build week chart data from recent trips (current week)
        const weekBuckets: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
        if (recentTripsRes.status === 'fulfilled') {
          const recentList = recentTripsRes.value.data?.results ?? recentTripsRes.value.data ?? [];
          const now = new Date();
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay()); // Sunday
          weekStart.setHours(0, 0, 0, 0);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          for (const t of recentList as any[]) {
            const d = new Date(t.start_time ?? t.started_at);
            if (d >= weekStart) weekBuckets[d.getDay()] = (weekBuckets[d.getDay()] ?? 0) + 1;
          }
        }
        const weekData: WeekEntry[] = DAY_LABELS.map((label, i) => ({ day: label, trips: weekBuckets[i] ?? 0 }));

        const perf: DriverPerformance = {
          total_trips: totalTrips,
          total_distance: perfRaw?.total_distance ?? 0,
          average_rating: driver ? parseFloat(String(driver.rating ?? 0)) : 0,
          on_time_percentage: perfRaw?.on_time_percentage ?? 0,
          total_passengers: perfRaw?.total_passengers ?? 0,
          this_month_trips: perfRaw?.this_month_trips ?? 0,
          this_month_earnings: perfRaw?.this_month_earnings ?? 0,
        };

        const score = computeScore(perf);
        const efficiencyPct =
          perf.total_passengers > 0
            ? Math.min(100, Math.round((perf.total_passengers / Math.max(1, perf.total_trips * 40)) * 100))
            : 0;

        setState({
          score,
          onTime: Math.round(perf.on_time_percentage),
          safety: Math.min(10, parseFloat((perf.average_rating * 2).toFixed(1))),
          rating: parseFloat(String(perf.average_rating ?? 0)),
          efficiency: efficiencyPct,
          streak: perfRaw?.streak_days ?? 0,
          totalTrips: perf.total_trips,
          rank: perfRaw?.rank,
          weekData,
        });
      } catch {
        // Show zeros on error
        setState({
          score: 0,
          onTime: 0,
          safety: 0,
          rating: 0,
          efficiency: 0,
          streak: 0,
          totalTrips: 0,
          weekData: DAY_LABELS.map((day) => ({ day, trips: 0 })),
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const s = state;

  return (
    <ScreenContainer scrollable>
      <AppBar title="Performances" showBack variant="glass" />

      <View style={styles.content}>

        {/* ── Circular gauge section ────────────────────────────────────────── */}
        <GlassCard variant="glow" style={styles.gaugeCard}>
          <Text style={styles.gaugeSectionLabel}>Score de Performance</Text>
          <View style={styles.gaugeCenter}>
            <CircularGauge score={loading ? 0 : (s?.score ?? 0)} />
          </View>
          <Text style={styles.gaugeCaption}>
            {!s || loading
              ? 'Chargement…'
              : s.score >= 80
              ? 'Excellente performance'
              : s.score >= 60
              ? 'Bonne performance'
              : 'Performance à améliorer'}
          </Text>
        </GlassCard>

        {/* ── 2×3 stats grid ────────────────────────────────────────────────── */}
        <View style={styles.gridRow}>
          <MiniStat
            label="Ponctualité"
            value={`${s?.onTime ?? 0}%`}
            icon="clock-check-outline"
            iconColor={C.primary}
          />
          <MiniStat
            label="Sécurité"
            value={`${s?.safety ?? 0}/10`}
            icon="shield-check-outline"
            iconColor={C.green}
          />
        </View>
        <View style={styles.gridRow}>
          <MiniStat
            label="Note"
            value={`${(s?.rating ?? 0).toFixed(1)} ★`}
            icon="star-outline"
            iconColor={C.amber}
          />
          <MiniStat
            label="Efficacité"
            value={`${s?.efficiency ?? 0}%`}
            icon="lightning-bolt-outline"
            iconColor={C.primary}
          />
        </View>
        <View style={styles.gridRow}>
          <MiniStat
            label="Série"
            value={`${s?.streak ?? 0} j`}
            icon="fire"
            iconColor="#F97316"
            subtext="jours consécutifs"
          />
          <MiniStat
            label="Trajets totaux"
            value={String(s?.totalTrips ?? 0)}
            icon="bus-multiple"
            iconColor={C.primary}
          />
        </View>

        {/* ── Leaderboard card ───────────────────────────────────────────────── */}
        <GlassCard variant="primary" style={styles.leaderboardCard}>
          <View style={styles.leaderboardLeft}>
            <View style={styles.rankBadge}>
              <MaterialCommunityIcons name="trophy-outline" size={20} color={C.amber} />
              {s?.rank != null && (
                <Text style={styles.rankNumber}>#{s.rank}</Text>
              )}
            </View>
            <View style={styles.leaderboardTextBlock}>
              <Text style={styles.leaderboardTitle}>Classement Général</Text>
              <Text style={styles.leaderboardSub}>
                {s?.rank != null
                  ? `Vous êtes dans le top ${Math.ceil((s.rank / Math.max(1, s.totalTrips)) * 100)}% cette semaine`
                  : 'Consultez votre position dans le classement'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.leaderboardBtn}
            onPress={() => router.push('/(driver)/ratings' as never)}
            accessibilityRole="button"
            accessibilityLabel="Voir le classement"
          >
            <Text style={styles.leaderboardBtnText}>Voir</Text>
          </TouchableOpacity>
        </GlassCard>

        {/* ── Weekly chart ──────────────────────────────────────────────────── */}
        <WeeklyChart weekData={s?.weekData ?? DAY_LABELS.map((day) => ({ day, trips: 0 }))} />

      </View>
    </ScreenContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },

  // Gauge card
  gaugeCard: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  gaugeSectionLabel: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  gaugeCenter: {
    marginVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeRing: {
    position: 'absolute',
  },
  gaugeScore: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 44,
  },
  gaugeScoreUnit: {
    color: C.muted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: -2,
  },
  gaugeCaption: {
    color: C.muted,
    fontSize: 13,
    fontWeight: '500',
  },

  // Stats grid
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  miniStatCard: {
    flex: 1,
    padding: 14,
    gap: 4,
  },
  miniStatIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(6,182,212,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(6,182,212,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  miniStatValue: {
    color: C.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  miniStatLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  miniStatSub: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '400',
  },

  // Leaderboard
  leaderboardCard: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  leaderboardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankBadge: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.30)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  rankNumber: {
    color: C.amber,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  leaderboardTextBlock: {
    flex: 1,
    gap: 2,
  },
  leaderboardTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: '700',
  },
  leaderboardSub: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  leaderboardBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  leaderboardBtnText: {
    color: C.bgDark,
    fontSize: 13,
    fontWeight: '700',
  },

  // Weekly chart
  weeklyCard: {
    padding: 16,
    gap: 14,
    marginBottom: 8,
  },
  weeklyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weeklyTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: '700',
  },
  weeklyTotal: {
    color: C.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 80,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barTrack: {
    flex: 1,
    width: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: C.primary,
    borderRadius: 4,
  },
  barDay: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '600',
  },
});
