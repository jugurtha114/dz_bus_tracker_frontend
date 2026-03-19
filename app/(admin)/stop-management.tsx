import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal,
  ActivityIndicator, Alert, RefreshControl, FlatList, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { InputField } from '../../src/components/ui/InputField';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { StopService } from '../../src/services/stop.service';
import { useDebounce } from '../../src/hooks/useDebounce';
import type { Stop } from '../../src/types/stop.types';

const C = {
  bg: '#030D1A',
  card: 'rgba(13,31,53,0.80)',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
};

interface StopForm {
  name: string;
  code: string;
  latitude: string;
  longitude: string;
  address: string;
}
const EMPTY_FORM: StopForm = { name: '', code: '', latitude: '', longitude: '', address: '' };

export default function StopManagementScreen() {
  const [stops, setStops] = useState<Stop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [showModal, setShowModal] = useState(false);
  const [editingStop, setEditingStop] = useState<Stop | null>(null);
  const [form, setForm] = useState<StopForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchStops = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const params: Record<string, unknown> = { page: pageNum, page_size: 20 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await StopService.list(params);
      const results = res.results ?? [];
      setStops((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!res.next);
      setPage(pageNum);
    } catch {
      /* keep state */
    }
  }, [debouncedSearch]);

  useEffect(() => {
    setIsLoading(true);
    fetchStops(1, true).finally(() => setIsLoading(false));
  }, [fetchStops]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchStops(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchStops(page + 1, false);
    setIsLoadingMore(false);
  };

  const openCreate = () => {
    setEditingStop(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (stop: Stop) => {
    setEditingStop(stop);
    setForm({
      name: stop.name,
      code: stop.code,
      latitude: String(stop.latitude),
      longitude: String(stop.longitude),
      address: stop.address ?? '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      Alert.alert('Champs requis', 'Nom et code sont obligatoires.');
      return;
    }
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (form.latitude) {
      if (isNaN(lat)) { Alert.alert('Erreur', 'Latitude invalide.'); return; }
      if (lat < -90 || lat > 90) { Alert.alert('Erreur', 'La latitude doit être comprise entre -90 et 90.'); return; }
    }
    if (form.longitude) {
      if (isNaN(lng)) { Alert.alert('Erreur', 'Longitude invalide.'); return; }
      if (lng < -180 || lng > 180) { Alert.alert('Erreur', 'La longitude doit être comprise entre -180 et 180.'); return; }
    }

    setSaving(true);
    try {
      const payload: Partial<Stop> = {
        name: form.name.trim(),
        code: form.code.trim(),
        address: form.address.trim() || undefined,
        ...(form.latitude ? { latitude: lat } : {}),
        ...(form.longitude ? { longitude: lng } : {}),
      };
      if (editingStop) {
        const updated = await StopService.update(editingStop.id, payload);
        setStops((prev) => prev.map((s) => s.id === editingStop.id ? { ...s, ...updated } : s));
      } else {
        const created = await StopService.create(payload);
        setStops((prev) => [created, ...prev]);
      }
      setShowModal(false);
    } catch {
      Alert.alert('Erreur', "Impossible de sauvegarder l'arrêt.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (stop: Stop) => {
    Alert.alert(
      "Supprimer l'arrêt",
      `Supprimer "${stop.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            setActionLoadingId(stop.id);
            try {
              await StopService.update(stop.id, { is_active: false });
              setStops((prev) => prev.filter((s) => s.id !== stop.id));
            } catch {
              Alert.alert('Erreur', "Impossible de supprimer cet arrêt.");
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ],
    );
  };

  const setField = (key: keyof StopForm) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const renderStop = ({ item }: { item: Stop }) => {
    const isActing = actionLoadingId === item.id;
    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="map-marker" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{item.name}</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>
              {item.code}
              {item.latitude && item.longitude ? ` · ${Number(item.latitude).toFixed(4)}, ${Number(item.longitude).toFixed(4)}` : ''}
            </Text>
            {item.lines_count != null && (
              <Text style={{ color: C.muted, fontSize: 11, marginTop: 1 }}>{item.lines_count} ligne(s)</Text>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              onPress={() => openEdit(item)}
              accessibilityLabel="Modifier l'arrêt"
              accessibilityRole="button"
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
            >
              <MaterialCommunityIcons name="pencil-outline" size={16} color={C.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDelete(item)}
              disabled={isActing}
              accessibilityLabel="Supprimer l'arrêt"
              accessibilityRole="button"
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.10)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)', alignItems: 'center', justifyContent: 'center' }}
            >
              {isActing
                ? <ActivityIndicator size="small" color={C.danger} />
                : <MaterialCommunityIcons name="trash-can-outline" size={16} color={C.danger} />}
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar
        title="Gestion des arrêts"
        showBack
        variant="glass"
        actions={[{ icon: 'plus', onPress: openCreate, accessibilityLabel: 'Ajouter un arrêt' }]}
      />

      {/* Search */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 8 }}>
          <MaterialCommunityIcons name="magnify" size={18} color={C.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un arrêt..."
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

      {isLoading ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ backgroundColor: C.card, borderRadius: 14, padding: 14, gap: 8 }}>
              <SkeletonLoader height={14} />
              <SkeletonLoader width="50%" height={12} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={stops}
          keyExtractor={(item) => item.id}
          renderItem={renderStop}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 100 }}
          ListEmptyComponent={<EmptyState icon="map-marker-multiple" title="Aucun arrêt" message="Ajoutez votre premier arrêt avec le bouton +." />}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={openCreate}
        style={{ position: 'absolute', bottom: 32, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
        accessibilityLabel="Ajouter un arrêt"
      >
        <MaterialCommunityIcons name="plus" size={28} color="#030D1A" />
      </TouchableOpacity>

      {/* Create/Edit Modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(3,13,26,0.85)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: C.border }}>
            <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: C.text, fontWeight: '700', fontSize: 18 }}>{editingStop ? "Modifier l'arrêt" : 'Nouvel arrêt'}</Text>
                <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                  <MaterialCommunityIcons name="close" size={24} color={C.muted} />
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 2 }}>
                  <InputField label="Nom *" placeholder="Ex: Place des Martyrs" value={form.name} onChangeText={setField('name')} leftIcon="map-marker-outline" />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Code *" placeholder="Ex: S01" value={form.code} onChangeText={setField('code')} leftIcon="tag-outline" />
                </View>
              </View>
              <InputField label="Adresse" placeholder="Ex: Rue Didouche Mourad" value={form.address} onChangeText={setField('address')} leftIcon="home-map-marker" />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <InputField label="Latitude" placeholder="Ex: 36.7538" value={form.latitude} onChangeText={setField('latitude')} keyboardType="numeric" leftIcon="crosshairs-gps" />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Longitude" placeholder="Ex: 3.0588" value={form.longitude} onChangeText={setField('longitude')} keyboardType="numeric" leftIcon="crosshairs-gps" />
                </View>
              </View>
              <PrimaryButton label={editingStop ? 'Enregistrer' : "Créer l'arrêt"} onPress={handleSave} loading={saving} icon={editingStop ? 'content-save' : 'plus'} size="lg" />
              <View style={{ height: 16 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
