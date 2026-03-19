import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal,
  ActivityIndicator, Alert, RefreshControl, FlatList, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { InputField } from '../../src/components/ui/InputField';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { DriverService } from '../../src/services/driver.service';
import { useDebounce } from '../../src/hooks/useDebounce';
import type { Driver } from '../../src/types/driver.types';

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
};

const DRIVER_TABS = ['Tous', 'En attente', 'Approuvés', 'Suspendus'] as const;
type DriverTab = typeof DRIVER_TABS[number];

type ReasonModalMode = 'reject' | 'suspend';

export default function DriverManagementScreen() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [activeTab, setActiveTab] = useState<DriverTab>('Tous');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Reason modal
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [reasonModalMode, setReasonModalMode] = useState<ReasonModalMode>('reject');
  const [reasonTargetDriver, setReasonTargetDriver] = useState<Driver | null>(null);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDrivers = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const params: Record<string, unknown> = { page: pageNum, page_size: 20, expand_user: true };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (activeTab === 'En attente') params.status = 'pending_approval';
      else if (activeTab === 'Approuvés') params.status = 'approved';
      else if (activeTab === 'Suspendus') params.status = 'suspended';
      const res = await DriverService.list(params);
      const results = res.results ?? [];
      setDrivers((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!res.next);
      setPage(pageNum);
    } catch {
      // keep state
    }
  }, [debouncedSearch, activeTab]);

  useEffect(() => {
    setIsLoading(true);
    fetchDrivers(1, true).finally(() => setIsLoading(false));
  }, [fetchDrivers]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDrivers(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchDrivers(page + 1, false);
    setIsLoadingMore(false);
  };

  const handleApprove = async (driver: Driver) => {
    setActionLoadingId(driver.id);
    try {
      await DriverService.approve(driver.id);
      setDrivers((prev) => prev.map((d) => d.id === driver.id ? { ...d, status: 'approved' } : d));
    } catch {
      Alert.alert('Erreur', "Impossible d'approuver ce chauffeur.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const openRejectModal = (driver: Driver) => {
    setReasonTargetDriver(driver);
    setReasonModalMode('reject');
    setReason('');
    setShowReasonModal(true);
  };

  const openSuspendModal = (driver: Driver) => {
    setReasonTargetDriver(driver);
    setReasonModalMode('suspend');
    setReason('');
    setShowReasonModal(true);
  };

  const confirmAction = async () => {
    if (!reasonTargetDriver) return;
    setIsSubmitting(true);
    try {
      if (reasonModalMode === 'reject') {
        await DriverService.reject(reasonTargetDriver.id, reason.trim() || 'Documents non conformes');
        setDrivers((prev) => prev.map((d) => d.id === reasonTargetDriver.id ? { ...d, status: 'rejected' } : d));
      } else {
        await DriverService.suspend(reasonTargetDriver.id, reason.trim() || 'Suspendu par admin');
        setDrivers((prev) => prev.map((d) => d.id === reasonTargetDriver.id ? { ...d, status: 'suspended' } : d));
      }
      setShowReasonModal(false);
      setReasonTargetDriver(null);
    } catch {
      Alert.alert('Erreur', `Impossible de ${reasonModalMode === 'reject' ? 'rejeter' : 'suspendre'} ce chauffeur.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: Driver['status']): 'approved' | 'pending' | 'rejected' | 'suspended' => {
    if (status === 'pending_approval') return 'pending';
    if (status === 'approved') return 'approved';
    if (status === 'rejected') return 'rejected';
    return 'suspended';
  };

  const renderDriver = ({ item }: { item: Driver }) => {
    const isActing = actionLoadingId === item.id;
    const isPending = item.status === 'pending_approval';
    const isApproved = item.status === 'approved';
    const name = (item as any).full_name || `${item.user_details?.first_name ?? ''} ${item.user_details?.last_name ?? ''}`.trim() || 'Chauffeur';
    const stars = Math.round(typeof item.rating === 'string' ? parseFloat(item.rating) : (item.rating ?? 0));

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="account-tie" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{name}</Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>Permis: {item.driver_license_number || '–'}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <MaterialCommunityIcons key={s} name={s <= stars ? 'star' : 'star-outline'} size={12} color={s <= stars ? C.warn : C.muted} />
              ))}
              <Text style={{ color: C.muted, fontSize: 11, marginLeft: 2 }}>
                {(typeof item.rating === 'string' ? parseFloat(item.rating) : (item.rating ?? 0)).toFixed(1)}
              </Text>
            </View>
          </View>
          <StatusBadge status={getStatusBadge(item.status)} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {isPending && (
            <>
              <TouchableOpacity
                onPress={() => handleApprove(item)}
                disabled={isActing}
                accessibilityLabel="Approuver le chauffeur"
                accessibilityRole="button"
                style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.15)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.35)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
              >
                {isActing
                  ? <ActivityIndicator size="small" color={C.primary} />
                  : (
                    <>
                      <MaterialCommunityIcons name="check" size={16} color={C.primary} />
                      <Text style={{ color: C.primary, fontWeight: '700', fontSize: 13 }}>Approuver</Text>
                    </>
                  )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => openRejectModal(item)}
                disabled={isActing}
                accessibilityLabel="Rejeter le chauffeur"
                accessibilityRole="button"
                style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.10)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.30)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
              >
                <MaterialCommunityIcons name="close" size={16} color={C.danger} />
                <Text style={{ color: C.danger, fontWeight: '700', fontSize: 13 }}>Rejeter</Text>
              </TouchableOpacity>
            </>
          )}
          {isApproved && (
            <TouchableOpacity
              onPress={() => openSuspendModal(item)}
              disabled={isActing}
              accessibilityLabel="Suspendre le chauffeur"
              accessibilityRole="button"
              style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(100,116,139,0.10)', borderWidth: 1, borderColor: 'rgba(100,116,139,0.25)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
            >
              {isActing
                ? <ActivityIndicator size="small" color="#64748b" />
                : (
                  <>
                    <MaterialCommunityIcons name="pause-circle-outline" size={16} color="#64748b" />
                    <Text style={{ color: '#64748b', fontWeight: '700', fontSize: 13 }}>Suspendre</Text>
                  </>
                )}
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.08)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
            accessibilityLabel="Voir les détails du chauffeur"
            accessibilityRole="button"
            onPress={() => Alert.alert(
              name,
              `Email: ${item.user_details?.email ?? '-'}\nTél: ${item.user_details?.phone_number ?? item.phone_number ?? '-'}\nPermis: ${item.driver_license_number ?? '-'}\nTrajets: ${item.total_trips ?? 0}${item.rejection_reason ? `\nRaison: ${item.rejection_reason}` : ''}`
            )}
          >
            <MaterialCommunityIcons name="eye-outline" size={18} color={C.primary} />
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Gestion des chauffeurs" showBack variant="glass" />

      {/* Search */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 8 }}>
          <MaterialCommunityIcons name="magnify" size={18} color={C.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un chauffeur..."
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

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 48 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8, flexDirection: 'row' }}>
        {DRIVER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            hitSlop={{ top: 5, bottom: 5, left: 0, right: 0 }}
            accessibilityRole="button"
            accessibilityLabel={tab}
            style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: activeTab === tab ? C.primary : 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: activeTab === tab ? C.primary : C.border }}
          >
            <Text style={{ color: activeTab === tab ? '#030D1A' : C.muted, fontWeight: '700', fontSize: 13 }}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isLoading ? (
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ backgroundColor: C.card, borderRadius: 14, padding: 14, gap: 8 }}>
              <SkeletonLoader height={14} />
              <SkeletonLoader width="60%" height={12} />
              <SkeletonLoader width="40%" height={12} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={drivers}
          keyExtractor={(item) => item.id}
          renderItem={renderDriver}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 40 }}
          ListEmptyComponent={<EmptyState icon="account-tie" title="Aucun chauffeur trouvé" message="Les chauffeurs apparaissent ici après inscription." />}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}

      {/* Reject / Suspend with Reason Modal */}
      <Modal visible={showReasonModal} transparent animationType="fade" onRequestClose={() => setShowReasonModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>
                {reasonModalMode === 'reject' ? 'Rejeter le chauffeur' : 'Suspendre le chauffeur'}
              </Text>
              <TouchableOpacity onPress={() => setShowReasonModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                <MaterialCommunityIcons name="close" size={24} color={C.muted} />
              </TouchableOpacity>
            </View>

            {reasonTargetDriver && (
              <View style={{ backgroundColor: 'rgba(13,31,53,0.50)', borderRadius: 10, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MaterialCommunityIcons name="account-tie" size={28} color={C.primary} />
                <View>
                  <Text style={{ color: C.text, fontWeight: '700' }}>
                    {(reasonTargetDriver as any).full_name || `${reasonTargetDriver.user_details?.first_name ?? ''} ${reasonTargetDriver.user_details?.last_name ?? ''}`.trim() || 'Chauffeur'}
                  </Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>Permis: {reasonTargetDriver.driver_license_number || '–'}</Text>
                </View>
              </View>
            )}

            <InputField
              label={`Raison ${reasonModalMode === 'reject' ? 'du rejet' : 'de la suspension'} (optionnel)`}
              placeholder={reasonModalMode === 'reject' ? 'Ex: Documents non conformes' : 'Ex: Comportement inapproprié'}
              value={reason}
              onChangeText={setReason}
              leftIcon="alert-circle-outline"
            />

            <View style={{ gap: 10, marginTop: 20 }}>
              <TouchableOpacity
                onPress={confirmAction}
                disabled={isSubmitting}
                style={{
                  height: 50, borderRadius: 14,
                  backgroundColor: reasonModalMode === 'reject' ? 'rgba(239,68,68,0.12)' : 'rgba(100,116,139,0.15)',
                  borderWidth: 1,
                  borderColor: reasonModalMode === 'reject' ? 'rgba(239,68,68,0.35)' : 'rgba(100,116,139,0.30)',
                  alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8,
                }}
              >
                {isSubmitting
                  ? <ActivityIndicator size="small" color={reasonModalMode === 'reject' ? C.danger : '#64748b'} />
                  : (
                    <>
                      <MaterialCommunityIcons
                        name={reasonModalMode === 'reject' ? 'close-circle-outline' : 'pause-circle-outline'}
                        size={18}
                        color={reasonModalMode === 'reject' ? C.danger : '#64748b'}
                      />
                      <Text style={{
                        color: reasonModalMode === 'reject' ? C.danger : '#64748b',
                        fontWeight: '700', fontSize: 15,
                      }}>
                        {reasonModalMode === 'reject' ? 'Confirmer le rejet' : 'Confirmer la suspension'}
                      </Text>
                    </>
                  )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowReasonModal(false)}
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
