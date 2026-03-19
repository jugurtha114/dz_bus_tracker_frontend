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
import { LineService } from '../../src/services/line.service';
import { useDebounce } from '../../src/hooks/useDebounce';
import type { Line } from '../../src/types/line.types';

const C = {
  bg: '#030D1A',
  card: 'rgba(13,31,53,0.80)',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
};

const PRESET_COLORS = ['#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444', '#F97316'];

interface LineForm {
  name: string;
  code: string;
  color: string;
  description: string;
}
const EMPTY_FORM: LineForm = { name: '', code: '', color: '#06B6D4', description: '' };

export default function LineManagementScreen() {
  const [lines, setLines] = useState<Line[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // modal state
  const [showModal, setShowModal] = useState(false);
  const [editingLine, setEditingLine] = useState<Line | null>(null);
  const [form, setForm] = useState<LineForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchLines = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const params: Record<string, unknown> = { page: pageNum, page_size: 20 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await LineService.list(params);
      const results = res.results ?? [];
      setLines((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!res.next);
      setPage(pageNum);
    } catch {
      /* keep state */
    }
  }, [debouncedSearch]);

  useEffect(() => {
    setIsLoading(true);
    fetchLines(1, true).finally(() => setIsLoading(false));
  }, [fetchLines]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchLines(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchLines(page + 1, false);
    setIsLoadingMore(false);
  };

  const openCreate = () => {
    setEditingLine(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (line: Line) => {
    setEditingLine(line);
    setForm({ name: line.name, code: line.code, color: line.color ?? '#06B6D4', description: line.description ?? '' });
    setShowModal(true);
  };

  const HEX_RE = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      Alert.alert('Champs requis', 'Nom et code sont obligatoires.');
      return;
    }
    if (!HEX_RE.test(form.color)) {
      Alert.alert('Couleur invalide', 'La couleur doit être un code hexadécimal valide (ex: #06B6D4).');
      return;
    }
    setSaving(true);
    try {
      if (editingLine) {
        const updated = await LineService.update(editingLine.id, { name: form.name.trim(), code: form.code.trim(), color: form.color, description: form.description.trim() });
        setLines((prev) => prev.map((l) => l.id === editingLine.id ? { ...l, ...updated } : l));
      } else {
        const created = await LineService.create({ name: form.name.trim(), code: form.code.trim(), color: form.color, description: form.description.trim() });
        setLines((prev) => [created, ...prev]);
      }
      setShowModal(false);
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder la ligne.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (line: Line) => {
    Alert.alert(
      'Supprimer la ligne',
      `Supprimer "${line.name}" (${line.code}) ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            setActionLoadingId(line.id);
            try {
              await LineService.delete(line.id);
              setLines((prev) => prev.filter((l) => l.id !== line.id));
            } catch {
              Alert.alert('Erreur', 'Impossible de supprimer cette ligne.');
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ],
    );
  };

  const setField = (key: keyof LineForm) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const renderLine = ({ item }: { item: Line }) => {
    const isActing = actionLoadingId === item.id;
    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: `${item.color ?? C.primary}22`, borderWidth: 2, borderColor: item.color ?? C.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: item.color ?? C.primary, fontWeight: '800', fontSize: 13 }}>{item.code}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{item.name}</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>
              {item.stops_count ?? 0} arrêts{item.frequency_minutes ? ` · ${item.frequency_minutes} min` : ''}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              onPress={() => openEdit(item)}
              accessibilityLabel="Modifier la ligne"
              accessibilityRole="button"
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
            >
              <MaterialCommunityIcons name="pencil-outline" size={16} color={C.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDelete(item)}
              disabled={isActing}
              accessibilityLabel="Supprimer la ligne"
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
        title="Gestion des lignes"
        showBack
        variant="glass"
        actions={[{ icon: 'plus', onPress: openCreate, accessibilityLabel: 'Créer une ligne' }]}
      />

      {/* Search */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 8 }}>
          <MaterialCommunityIcons name="magnify" size={18} color={C.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher une ligne..."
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
          data={lines}
          keyExtractor={(item) => item.id}
          renderItem={renderLine}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 100 }}
          ListEmptyComponent={<EmptyState icon="routes" title="Aucune ligne" message="Créez votre première ligne avec le bouton +." />}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={openCreate}
        style={{ position: 'absolute', bottom: 32, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
        accessibilityLabel="Créer une ligne"
      >
        <MaterialCommunityIcons name="plus" size={28} color="#030D1A" />
      </TouchableOpacity>

      {/* Create/Edit Modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(3,13,26,0.85)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: C.border }}>
            <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: C.text, fontWeight: '700', fontSize: 18 }}>{editingLine ? 'Modifier la ligne' : 'Nouvelle ligne'}</Text>
                <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                  <MaterialCommunityIcons name="close" size={24} color={C.muted} />
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 2 }}>
                  <InputField label="Nom *" placeholder="Ex: Ligne Centre-Ville" value={form.name} onChangeText={setField('name')} leftIcon="routes" />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Code *" placeholder="Ex: L1" value={form.code} onChangeText={setField('code')} leftIcon="tag-outline" />
                </View>
              </View>

              <InputField label="Description" placeholder="Description optionnelle" value={form.description} onChangeText={setField('description')} leftIcon="text-box-outline" />

              <View style={{ gap: 8 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Couleur</Text>
                <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                  {PRESET_COLORS.map((color) => (
                    <TouchableOpacity
                      key={color}
                      onPress={() => setField('color')(color)}
                      accessibilityLabel={`Choisir la couleur ${color}`}
                      accessibilityRole="button"
                      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                      style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: color, borderWidth: form.color === color ? 3 : 0, borderColor: '#F0F8FF', alignItems: 'center', justifyContent: 'center' }}
                    >
                      {form.color === color && <MaterialCommunityIcons name="check" size={18} color="#030D1A" />}
                    </TouchableOpacity>
                  ))}
                </View>
                <InputField label="Hex personnalisé" placeholder="#06B6D4" value={form.color} onChangeText={setField('color')} leftIcon="palette-outline" />
              </View>

              <PrimaryButton label={editingLine ? 'Enregistrer' : 'Créer la ligne'} onPress={handleSave} loading={saving} icon={editingLine ? 'content-save' : 'plus'} size="lg" />
              <View style={{ height: 16 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
