import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal,
  ActivityIndicator, Alert, RefreshControl, FlatList, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { InputField } from '../../src/components/ui/InputField';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { DangerButton } from '../../src/components/ui/DangerButton';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { GamificationService } from '../../src/services/gamification.service';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import type { LeaderboardEntry, ReputationLevel } from '../../src/types/gamification.types';

const C = {
  bg: '#030D1A',
  card: 'rgba(13,31,53,0.80)',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
  warn: '#F59E0B',
  success: '#10B981',
  gold: '#F59E0B',
  silver: '#94A3B8',
  bronze: '#CD7C3E',
  platinum: '#8B5CF6',
};

const LEVEL_COLORS: Record<ReputationLevel, string> = {
  bronze: C.bronze,
  silver: C.silver,
  gold: C.gold,
  platinum: C.platinum,
};

const LEVEL_LABELS: Record<ReputationLevel, string> = {
  bronze: 'Bronze',
  silver: 'Argent',
  gold: 'Or',
  platinum: 'Platine',
};

interface ReputationEntry {
  id: string;
  user: string;
  user_name?: string;
  level: ReputationLevel;
  points: number;
  total_reports: number;
  verified_reports: number;
  accuracy_rate: number;
  multiplier: number;
}

type ActionType = 'award' | 'deduct';

export default function GamificationManagementScreen() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [reputation, setReputation] = useState<ReputationEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'reputation'>('leaderboard');

  // Points modal state
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<LeaderboardEntry | null>(null);
  const [actionType, setActionType] = useState<ActionType>('award');
  const [pointsAmount, setPointsAmount] = useState('');
  const [pointsReason, setPointsReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [lb, rep] = await Promise.allSettled([
        GamificationService.getLeaderboard(),
        apiClient.get(ENDPOINTS.GAMIFICATION.REPUTATION, { params: { page_size: 50 } }),
      ]);
      if (lb.status === 'fulfilled') setLeaderboard(lb.value);
      if (rep.status === 'fulfilled') {
        const repData = rep.value.data;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rawItems: any[] = Array.isArray(repData) ? repData : (repData?.results ?? []);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const items: ReputationEntry[] = rawItems.map((r: any) => ({
          id: r.id,
          user: r.user,
          user_name: r.user_name ?? r.user_details?.username,
          level: r.reputation_level ?? 'bronze',
          points: Math.round((Number(r.correct_reports) || 0) * 10),
          total_reports: Number(r.total_reports ?? 0),
          verified_reports: Number(r.correct_reports ?? 0),
          accuracy_rate: Number(r.accuracy_rate ?? 0) / 100, // backend 0-100 → frontend 0-1
          multiplier: Number(r.trust_multiplier ?? 1),
        }));
        setReputation(items);
      }
    } catch {
      // keep state
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    loadData().finally(() => setIsLoading(false));
  }, [loadData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const openPointsModal = (entry: LeaderboardEntry, type: ActionType) => {
    setSelectedEntry(entry);
    setActionType(type);
    setPointsAmount('');
    setPointsReason('');
    setShowPointsModal(true);
  };

  const handleApplyPoints = async () => {
    if (!pointsAmount.trim() || isNaN(Number(pointsAmount))) {
      Alert.alert('Erreur', 'Entrez un montant de points valide.');
      return;
    }
    const amount = parseInt(pointsAmount, 10);
    if (amount <= 0) {
      Alert.alert('Erreur', 'Le montant doit être supérieur à 0.');
      return;
    }

    setIsSaving(true);
    try {
      // Adjust the currency balance via the virtual-currency endpoint
      const adjustedAmount = actionType === 'deduct' ? -amount : amount;
      await apiClient.post(`${ENDPOINTS.GAMIFICATION.CURRENCY}adjust/`, {
        user_id: selectedEntry?.user_id,
        amount: adjustedAmount,
        reason: pointsReason.trim() || (actionType === 'award' ? 'Attribution admin' : 'Déduction admin'),
      });
      Alert.alert('Succès', `${amount} points ${actionType === 'award' ? 'attribués' : 'déduits'} avec succès.`);
      setShowPointsModal(false);
      await loadData();
    } catch {
      // Fallback: show a message as the endpoint may not exist
      Alert.alert(
        'Information',
        `Endpoint d'ajustement non disponible. Montant: ${actionType === 'deduct' ? '-' : '+'}${amount} pts pour ${selectedEntry?.user_name}.`
      );
      setShowPointsModal(false);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredLeaderboard = leaderboard.filter((e) =>
    !search.trim() || e.user_name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredReputation = reputation.filter((e) =>
    !search.trim() ||
    (e.user_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (e.user ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const getRankIcon = (rank: number) => {
    if (rank === 1) return { name: 'trophy', color: C.gold };
    if (rank === 2) return { name: 'medal', color: C.silver };
    if (rank === 3) return { name: 'medal-outline', color: C.bronze };
    return { name: 'account-circle-outline', color: C.muted };
  };

  const renderLeaderboardItem = ({ item }: { item: LeaderboardEntry }) => {
    const { name: rankIcon, color: rankColor } = getRankIcon(item.rank);
    const levelColor = LEVEL_COLORS[item.level] ?? C.muted;

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ alignItems: 'center', justifyContent: 'center', width: 36 }}>
            <MaterialCommunityIcons name={rankIcon as never} size={22} color={rankColor} />
            <Text style={{ color: rankColor, fontSize: 10, fontWeight: '800', marginTop: 1 }}>#{item.rank}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 14 }}>{item.user_name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ backgroundColor: `${levelColor}22`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                <Text style={{ color: levelColor, fontSize: 10, fontWeight: '700' }}>
                  {LEVEL_LABELS[item.level] ?? item.level}
                </Text>
              </View>
              <Text style={{ color: C.muted, fontSize: 11 }}>{item.reports_count} signalements</Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={{ color: C.primary, fontWeight: '800', fontSize: 16 }}>{item.points}</Text>
            <Text style={{ color: C.muted, fontSize: 10 }}>pts</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <TouchableOpacity
            onPress={() => openPointsModal(item, 'award')}
            accessibilityLabel="Attribuer des points"
            accessibilityRole="button"
            style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(16,185,129,0.12)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.30)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
          >
            <MaterialCommunityIcons name="plus-circle-outline" size={15} color={C.success} />
            <Text style={{ color: C.success, fontWeight: '700', fontSize: 12 }}>Attribuer</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => openPointsModal(item, 'deduct')}
            accessibilityLabel="Déduire des points"
            accessibilityRole="button"
            style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.10)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
          >
            <MaterialCommunityIcons name="minus-circle-outline" size={15} color={C.danger} />
            <Text style={{ color: C.danger, fontWeight: '700', fontSize: 12 }}>Déduire</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  const renderReputationItem = ({ item }: { item: ReputationEntry }) => {
    const levelColor = LEVEL_COLORS[item.level] ?? C.muted;
    const accuracy = Math.round((item.accuracy_rate ?? 0) * 100);

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: `${levelColor}22`, borderWidth: 1, borderColor: `${levelColor}44`, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="star" size={22} color={levelColor} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 14 }}>
              {item.user_name ?? item.user?.substring(0, 12) ?? 'Utilisateur'}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ backgroundColor: `${levelColor}22`, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 }}>
                <Text style={{ color: levelColor, fontSize: 10, fontWeight: '700' }}>
                  {LEVEL_LABELS[item.level] ?? item.level}
                </Text>
              </View>
              <Text style={{ color: C.muted, fontSize: 11 }}>x{item.multiplier?.toFixed(1) ?? '1.0'}</Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 3 }}>
            <Text style={{ color: C.primary, fontWeight: '700', fontSize: 15 }}>{item.points ?? 0}</Text>
            <Text style={{ color: C.muted, fontSize: 10 }}>Précision: {accuracy}%</Text>
            <Text style={{ color: C.muted, fontSize: 10 }}>{item.verified_reports}/{item.total_reports}</Text>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Gamification" showBack variant="glass" />

      {/* Search */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 8 }}>
          <MaterialCommunityIcons name="magnify" size={18} color={C.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un utilisateur..."
            placeholderTextColor={C.muted}
            style={{ flex: 1, color: C.text, fontSize: 14 }}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 13, bottom: 13, left: 13, right: 13 }} accessibilityLabel="Effacer la recherche" accessibilityRole="button">
              <MaterialCommunityIcons name="close-circle" size={18} color={C.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8, gap: 10 }}>
        {(['leaderboard', 'reputation'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={{ flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: activeTab === tab ? C.primary : 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: activeTab === tab ? C.primary : C.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: activeTab === tab ? '#030D1A' : C.muted, fontWeight: '700', fontSize: 13 }}>
              {tab === 'leaderboard' ? 'Classement' : 'Réputation'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ backgroundColor: C.card, borderRadius: 14, padding: 14, gap: 8 }}>
              <SkeletonLoader height={14} />
              <SkeletonLoader width="50%" height={12} />
            </View>
          ))}
        </View>
      ) : activeTab === 'leaderboard' ? (
        <FlatList
          data={filteredLeaderboard}
          keyExtractor={(item) => String(item.user_id ?? item.rank)}
          renderItem={renderLeaderboardItem}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 40 }}
          ListEmptyComponent={<EmptyState icon="trophy-outline" title="Classement vide" message="Aucun utilisateur trouvé." />}
        />
      ) : (
        <FlatList
          data={filteredReputation}
          keyExtractor={(item) => item.id}
          renderItem={renderReputationItem}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 40 }}
          ListEmptyComponent={<EmptyState icon="star-outline" title="Aucune réputation" message="Aucun utilisateur trouvé." />}
        />
      )}

      {/* Points Modal */}
      <Modal visible={showPointsModal} transparent animationType="fade" onRequestClose={() => setShowPointsModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>
                {actionType === 'award' ? 'Attribuer des points' : 'Déduire des points'}
              </Text>
              <TouchableOpacity onPress={() => setShowPointsModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                <MaterialCommunityIcons name="close" size={24} color={C.muted} />
              </TouchableOpacity>
            </View>

            {selectedEntry && (
              <View style={{ backgroundColor: 'rgba(13,31,53,0.50)', borderRadius: 12, padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MaterialCommunityIcons name="account-circle" size={32} color={C.primary} />
                <View>
                  <Text style={{ color: C.text, fontWeight: '700' }}>{selectedEntry.user_name}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>Solde actuel: {selectedEntry.points} pts</Text>
                </View>
              </View>
            )}

            <View style={{ gap: 14 }}>
              <InputField
                label={`Nombre de points à ${actionType === 'award' ? 'attribuer' : 'déduire'} *`}
                placeholder="Ex: 50"
                value={pointsAmount}
                onChangeText={setPointsAmount}
                keyboardType="numeric"
                leftIcon={actionType === 'award' ? 'plus-circle-outline' : 'minus-circle-outline'}
              />
              <InputField
                label="Raison (optionnel)"
                placeholder="Ex: Bonus de participation"
                value={pointsReason}
                onChangeText={setPointsReason}
                leftIcon="text"
              />
            </View>

            <View style={{ gap: 10, marginTop: 20 }}>
              {actionType === 'award' ? (
                <PrimaryButton
                  label="Attribuer les points"
                  onPress={handleApplyPoints}
                  loading={isSaving}
                  icon="plus-circle-outline"
                  size="lg"
                />
              ) : (
                <DangerButton
                  label="Déduire les points"
                  onPress={handleApplyPoints}
                  loading={isSaving}
                  icon="minus-circle-outline"
                />
              )}
              <TouchableOpacity
                onPress={() => setShowPointsModal(false)}
                style={{ height: 50, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(6,182,212,0.4)', alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ color: C.primary, fontWeight: '700', fontSize: 15 }}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
