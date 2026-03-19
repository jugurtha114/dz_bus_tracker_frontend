import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  Modal, ActivityIndicator, Alert, RefreshControl, FlatList, ScrollView,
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
import { BusService } from '../../src/services/bus.service';
import { useDebounce } from '../../src/hooks/useDebounce';
import type { Bus } from '../../src/types/bus.types';

const BUS_TABS = ['Tous', 'En attente', 'Approuvés'] as const;
type BusTab = typeof BUS_TABS[number];

const C = {
  bg: '#030D1A',
  card: 'rgba(13,31,53,0.80)',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
};

interface CreateForm {
  license_plate: string;
  model: string;
  capacity: string;
  year: string;
}
const EMPTY_FORM: CreateForm = { license_plate: '', model: '', capacity: '', year: '' };

export default function AdminBusManagementScreen() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [activeTab, setActiveTab] = useState<BusTab>('Tous');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CreateForm>(EMPTY_FORM);
  const [creating, setCreating] = useState(false);

  // Reject modal state
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectTargetBus, setRejectTargetBus] = useState<Bus | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  const fetchBuses = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const params: Record<string, unknown> = { page: pageNum, page_size: 20 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (activeTab === 'En attente') params.is_approved = false;
      else if (activeTab === 'Approuvés') params.is_approved = true;
      const res = await BusService.list(params);
      const results = res.results ?? [];
      setBuses((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!res.next);
      setPage(pageNum);
    } catch {
      /* keep state */
    }
  }, [debouncedSearch, activeTab]);

  useEffect(() => {
    setIsLoading(true);
    fetchBuses(1, true).finally(() => setIsLoading(false));
  }, [fetchBuses]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchBuses(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchBuses(page + 1, false);
    setIsLoadingMore(false);
  };

  const handleApprove = async (bus: Bus) => {
    setActionLoadingId(bus.id);
    try {
      await BusService.approve(bus.id);
      setBuses((prev) => prev.map((b) => b.id === bus.id ? { ...b, status: 'active' } : b));
    } catch {
      Alert.alert('Erreur', "Impossible d'approuver ce bus.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = (bus: Bus) => {
    setRejectTargetBus(bus);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectTargetBus) return;
    setIsRejecting(true);
    try {
      await BusService.reject(rejectTargetBus.id, rejectReason.trim() || 'Rejeté par admin');
      setBuses((prev) => prev.map((b) => b.id === rejectTargetBus.id ? { ...b, status: 'inactive' } : b));
      setShowRejectModal(false);
      setRejectTargetBus(null);
    } catch {
      Alert.alert('Erreur', 'Impossible de rejeter ce bus.');
    } finally {
      setIsRejecting(false);
    }
  };

  const handleSuspend = (bus: Bus) => {
    Alert.alert(
      'Suspendre le bus',
      `Suspendre le bus ${bus.license_plate} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Suspendre', style: 'destructive',
          onPress: async () => {
            setActionLoadingId(bus.id);
            try {
              await BusService.update(bus.id, { status: 'inactive' } as Partial<Bus>);
              setBuses((prev) => prev.map((b) => b.id === bus.id ? { ...b, status: 'inactive' } : b));
            } catch {
              Alert.alert('Erreur', 'Impossible de suspendre ce bus.');
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ],
    );
  };

  const handleCreate = async () => {
    if (!form.license_plate.trim() || !form.model.trim()) {
      Alert.alert('Champs requis', 'Plaque et modèle sont obligatoires.');
      return;
    }
    if (form.capacity.trim()) {
      const cap = parseInt(form.capacity, 10);
      if (isNaN(cap) || cap <= 0) {
        Alert.alert('Valeur invalide', 'La capacité doit être un nombre entier positif.');
        return;
      }
    }
    if (form.year.trim()) {
      const yr = parseInt(form.year, 10);
      if (isNaN(yr) || yr < 1900 || yr > new Date().getFullYear() + 1) {
        Alert.alert('Année invalide', `L'année doit être comprise entre 1900 et ${new Date().getFullYear() + 1}.`);
        return;
      }
    }
    setCreating(true);
    try {
      const fd = new FormData();
      fd.append('license_plate', form.license_plate.trim());
      fd.append('model', form.model.trim());
      if (form.capacity) fd.append('capacity', form.capacity);
      if (form.year) fd.append('year', form.year);
      const newBus = await BusService.create(fd);
      setBuses((prev) => [newBus, ...prev]);
      setShowCreate(false);
      setForm(EMPTY_FORM);
    } catch {
      Alert.alert('Erreur', "Impossible de créer le bus.");
    } finally {
      setCreating(false);
    }
  };

  const setField = (key: keyof CreateForm) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const getBusStatusBadge = (status: Bus['status']): 'approved' | 'pending' | 'suspended' | 'maintenance' | 'inactive' => {
    if (status === 'pending_approval') return 'pending';
    if (status === 'active') return 'approved';
    if (status === 'maintenance') return 'maintenance';
    return 'suspended';
  };

  const renderBus = ({ item }: { item: Bus }) => {
    const isActing = actionLoadingId === item.id;
    const isPending = item.status === 'pending_approval';
    const isActive = item.status === 'active';

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="bus" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{item.license_plate}</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>
              {item.model}{item.capacity ? ` · ${item.capacity} places` : ''}
            </Text>
          </View>
          <StatusBadge status={getBusStatusBadge(item.status)} />
        </View>

        {(isPending || isActive) && (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {isPending && (
              <>
                <TouchableOpacity
                  onPress={() => handleApprove(item)}
                  disabled={isActing}
                  accessibilityLabel="Approuver le bus"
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
                  onPress={() => handleReject(item)}
                  disabled={isActing}
                  accessibilityLabel="Rejeter le bus"
                  accessibilityRole="button"
                  style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.10)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.30)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
                >
                  <MaterialCommunityIcons name="close" size={16} color={C.danger} />
                  <Text style={{ color: C.danger, fontWeight: '700', fontSize: 13 }}>Rejeter</Text>
                </TouchableOpacity>
              </>
            )}
            {isActive && (
              <TouchableOpacity
                onPress={() => handleSuspend(item)}
                disabled={isActing}
                accessibilityLabel="Suspendre le bus"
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
          </View>
        )}
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar
        title="Gestion des bus"
        showBack
        variant="glass"
        actions={[{ icon: 'plus', onPress: () => setShowCreate(true), accessibilityLabel: 'Ajouter un bus' }]}
      />

      {/* Search */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 8 }}>
          <MaterialCommunityIcons name="magnify" size={18} color={C.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher une plaque, modèle..."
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
        {BUS_TABS.map((tab) => (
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
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={buses}
          keyExtractor={(item) => item.id}
          renderItem={renderBus}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 100 }}
          ListEmptyComponent={<EmptyState icon="bus-alert" title="Aucun bus trouvé" message="Ajoutez votre premier bus avec le bouton +." />}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => setShowCreate(true)}
        style={{ position: 'absolute', bottom: 32, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
        accessibilityLabel="Ajouter un bus"
      >
        <MaterialCommunityIcons name="plus" size={28} color="#030D1A" />
      </TouchableOpacity>

      {/* Create Modal */}
      <Modal visible={showCreate} transparent animationType="slide" onRequestClose={() => setShowCreate(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(3,13,26,0.85)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 16, borderTopWidth: 1, borderColor: C.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: C.text, fontWeight: '700', fontSize: 18 }}>Nouveau bus</Text>
              <TouchableOpacity onPress={() => { setShowCreate(false); setForm(EMPTY_FORM); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                <MaterialCommunityIcons name="close" size={24} color={C.muted} />
              </TouchableOpacity>
            </View>
            <InputField label="Plaque d'immatriculation *" placeholder="Ex: 12345-003-16" value={form.license_plate} onChangeText={setField('license_plate')} leftIcon="card-text-outline" />
            <InputField label="Modèle *" placeholder="Ex: Mercedes Sprinter" value={form.model} onChangeText={setField('model')} leftIcon="bus-side" />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <InputField label="Capacité" placeholder="Ex: 30" value={form.capacity} onChangeText={setField('capacity')} keyboardType="numeric" leftIcon="account-group-outline" />
              </View>
              <View style={{ flex: 1 }}>
                <InputField label="Année" placeholder="Ex: 2020" value={form.year} onChangeText={setField('year')} keyboardType="numeric" leftIcon="calendar-outline" />
              </View>
            </View>
            <PrimaryButton label="Créer le bus" onPress={handleCreate} loading={creating} icon="bus-plus" size="lg" />
          </View>
        </View>
      </Modal>

      {/* Reject with Reason Modal */}
      <Modal visible={showRejectModal} transparent animationType="fade" onRequestClose={() => setShowRejectModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>Rejeter le bus</Text>
              <TouchableOpacity onPress={() => setShowRejectModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                <MaterialCommunityIcons name="close" size={24} color={C.muted} />
              </TouchableOpacity>
            </View>
            {rejectTargetBus && (
              <View style={{ backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 10, padding: 12, marginBottom: 16 }}>
                <Text style={{ color: C.text, fontWeight: '600' }}>{rejectTargetBus.license_plate}</Text>
                <Text style={{ color: C.muted, fontSize: 12 }}>{rejectTargetBus.model}</Text>
              </View>
            )}
            <InputField
              label="Raison du rejet (optionnel)"
              placeholder="Ex: Documents non conformes"
              value={rejectReason}
              onChangeText={setRejectReason}
              leftIcon="alert-circle-outline"
            />
            <View style={{ gap: 10, marginTop: 20 }}>
              <TouchableOpacity
                onPress={confirmReject}
                disabled={isRejecting}
                style={{ height: 50, borderRadius: 14, backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}
              >
                {isRejecting
                  ? <ActivityIndicator size="small" color={C.danger} />
                  : (
                    <>
                      <MaterialCommunityIcons name="close-circle-outline" size={18} color={C.danger} />
                      <Text style={{ color: C.danger, fontWeight: '700', fontSize: 15 }}>Confirmer le rejet</Text>
                    </>
                  )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowRejectModal(false)}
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
