import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, Modal,
  ActivityIndicator, Alert, RefreshControl, FlatList, ScrollView, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { InputField } from '../../src/components/ui/InputField';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { DisruptionService } from '../../src/services/disruption.service';
import { LineService } from '../../src/services/line.service';
import type { ServiceDisruption, DisruptionType } from '../../src/types/disruption.types';
import type { Line } from '../../src/types/line.types';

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

const TYPE_LABELS: Record<DisruptionType, string> = {
  suspension: 'Suspension',
  delay: 'Retard majeur',
  diversion: 'Déviation',
  other: 'Autre',
};

const TYPE_ICONS: Record<DisruptionType, string> = {
  suspension: 'bus-stop',
  delay: 'clock-alert-outline',
  diversion: 'routes',
  other: 'alert-circle-outline',
};

const DISRUPTION_TYPES: DisruptionType[] = ['suspension', 'delay', 'diversion', 'other'];

/** Returns ISO-8601 local datetime string (no timezone) suitable for backend */
function toIsoLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

/** Compact date/time input with quick-fill presets */
function DateTimeInput({
  label, value, onChange, required = false,
}: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  const parsedDate = value ? new Date(value) : null;
  const isValid = parsedDate && !isNaN(parsedDate.getTime());

  const presets = [
    { label: 'Maintenant', ms: 0 },
    { label: '+1h', ms: 60 * 60 * 1000 },
    { label: '+24h', ms: 24 * 60 * 60 * 1000 },
  ];

  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>
        {label}{required ? ' *' : ''}
      </Text>

      {/* Quick-fill buttons */}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {presets.map((p) => (
          <TouchableOpacity
            key={p.label}
            onPress={() => onChange(toIsoLocal(new Date(Date.now() + p.ms)))}
            hitSlop={{ top: 10, bottom: 10, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel={p.label}
            style={{
              paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
              backgroundColor: 'rgba(6,182,212,0.10)',
              borderWidth: 1, borderColor: 'rgba(6,182,212,0.25)',
            }}
          >
            <Text style={{ color: '#06B6D4', fontSize: 11, fontWeight: '700' }}>{p.label}</Text>
          </TouchableOpacity>
        ))}
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChange('')}
            hitSlop={{ top: 10, bottom: 10, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel="Effacer la date"
            style={{
              paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
              backgroundColor: 'rgba(100,116,139,0.10)',
              borderWidth: 1, borderColor: 'rgba(100,116,139,0.20)',
            }}
          >
            <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '600' }}>Effacer</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Text input */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: 'rgba(13,31,53,0.70)', borderRadius: 12,
        borderWidth: 1, borderColor: value && !isValid ? '#EF4444' : 'rgba(6,182,212,0.18)',
        paddingHorizontal: 14, height: 46,
      }}>
        <MaterialCommunityIcons name="calendar-clock" size={18} color="#64748b" />
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="2024-01-15T08:00:00"
          placeholderTextColor="#64748b"
          style={{ flex: 1, color: '#F0F8FF', fontSize: 13, fontFamily: 'monospace' }}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Human-readable preview */}
      {isValid && (
        <Text style={{ color: '#06B6D4', fontSize: 11, paddingLeft: 4 }}>
          {parsedDate!.toLocaleDateString('fr-DZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          {' à '}
          {parsedDate!.toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      )}
      {value.length > 0 && !isValid && (
        <Text style={{ color: '#EF4444', fontSize: 11, paddingLeft: 4 }}>Date invalide</Text>
      )}
    </View>
  );
}

interface DisruptionForm {
  title: string;
  description: string;
  type: DisruptionType;
  affected_line_id: string;
  starts_at: string;
  ends_at: string;
}

const EMPTY_FORM: DisruptionForm = {
  title: '',
  description: '',
  type: 'other',
  affected_line_id: '',
  starts_at: '',
  ends_at: '',
};

export default function AdminDisruptionsScreen() {
  const [disruptions, setDisruptions] = useState<ServiceDisruption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingDisruption, setEditingDisruption] = useState<ServiceDisruption | null>(null);
  const [form, setForm] = useState<DisruptionForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [lines, setLines] = useState<Line[]>([]);
  const [linesLoading, setLinesLoading] = useState(false);

  const fetchDisruptions = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const res = await DisruptionService.list({ page: pageNum, page_size: 20 });
      const results = res.results ?? [];
      setDisruptions((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!(res as { next?: string }).next);
      setPage(pageNum);
    } catch {
      // keep state
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    fetchDisruptions(1, true).finally(() => setIsLoading(false));
  }, [fetchDisruptions]);

  useEffect(() => {
    setLinesLoading(true);
    LineService.list({ page_size: 100 })
      .then((res) => setLines(res.results ?? []))
      .catch(() => {})
      .finally(() => setLinesLoading(false));
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDisruptions(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchDisruptions(page + 1, false);
    setIsLoadingMore(false);
  };

  const openCreate = () => {
    setEditingDisruption(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (d: ServiceDisruption) => {
    setEditingDisruption(d);
    setForm({
      title: d.title,
      description: d.description,
      type: d.type,
      affected_line_id: (d.affected_lines ?? [])[0] ?? '',
      starts_at: d.starts_at ?? '',
      ends_at: d.ends_at ?? '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      Alert.alert('Champs requis', 'Titre et description sont obligatoires.');
      return;
    }
    if (!form.affected_line_id) {
      Alert.alert('Ligne requise', 'Veuillez sélectionner une ligne affectée.');
      return;
    }
    if (!form.starts_at.trim()) {
      Alert.alert('Date requise', 'Veuillez renseigner la date de début. Utilisez les boutons de saisie rapide ou entrez la date manuellement.');
      return;
    }
    if (isNaN(new Date(form.starts_at).getTime())) {
      Alert.alert('Date invalide', 'La date de début n\'est pas reconnue. Utilisez les boutons "Maintenant", "+1h" ou "+24h" pour une saisie rapide.');
      return;
    }
    if (form.ends_at.trim() && isNaN(new Date(form.ends_at).getTime())) {
      Alert.alert('Date invalide', 'La date de fin n\'est pas reconnue. Utilisez les boutons de saisie rapide ou corrigez la valeur manuellement.');
      return;
    }
    if (form.ends_at.trim() && new Date(form.ends_at) <= new Date(form.starts_at)) {
      Alert.alert('Dates invalides', 'La date de fin doit être postérieure à la date de début.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        affected_lines: [form.affected_line_id],
        starts_at: form.starts_at,
        ...(form.ends_at ? { ends_at: form.ends_at } : {}),
      };

      if (editingDisruption) {
        const updated = await DisruptionService.update(editingDisruption.id, payload);
        setDisruptions((prev) => prev.map((d) => d.id === editingDisruption.id ? updated : d));
      } else {
        const created = await DisruptionService.create(payload as Parameters<typeof DisruptionService.create>[0]);
        setDisruptions((prev) => [created, ...prev]);
      }
      setShowModal(false);
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder la perturbation.');
    } finally {
      setSaving(false);
    }
  };

  const handleResolve = (d: ServiceDisruption) => {
    Alert.alert(
      'Résoudre la perturbation',
      `Marquer "${d.title}" comme résolue ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Résoudre', style: 'default',
          onPress: async () => {
            setActionLoadingId(d.id);
            try {
              const updated = await DisruptionService.update(d.id, { status: 'resolved' });
              setDisruptions((prev) => prev.map((x) => x.id === d.id ? updated : x));
            } catch {
              Alert.alert('Erreur', 'Impossible de résoudre cette perturbation.');
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ]
    );
  };

  const setField = <K extends keyof DisruptionForm>(key: K) => (val: DisruptionForm[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const renderDisruption = ({ item }: { item: ServiceDisruption }) => {
    const isActing = actionLoadingId === item.id;
    const isActive = item.status === 'active';
    const typeIcon = TYPE_ICONS[item.type] ?? 'alert-circle-outline';

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(245,158,11,0.12)', borderWidth: 1, borderColor: 'rgba(245,158,11,0.30)', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
            <MaterialCommunityIcons name={typeIcon as never} size={22} color={C.warn} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: C.text, fontWeight: '700', fontSize: 14, flex: 1 }}>{item.title}</Text>
              <View style={{ backgroundColor: 'rgba(245,158,11,0.15)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                <Text style={{ color: C.warn, fontSize: 10, fontWeight: '700' }}>{TYPE_LABELS[item.type] ?? item.type}</Text>
              </View>
            </View>
            <Text style={{ color: C.muted, fontSize: 12 }} numberOfLines={2}>{item.description}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <Text style={{ color: C.muted, fontSize: 11 }}>{TYPE_LABELS[item.type]}</Text>
              <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: C.muted }} />
              <View style={{
                backgroundColor: isActive ? 'rgba(6,182,212,0.15)' : 'rgba(16,185,129,0.15)',
                paddingHorizontal: 7, paddingVertical: 1, borderRadius: 4,
              }}>
                <Text style={{ color: isActive ? C.primary : C.success, fontSize: 10, fontWeight: '700' }}>
                  {isActive ? 'Active' : 'Résolue'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {isActive && (
            <TouchableOpacity
              onPress={() => handleResolve(item)}
              disabled={isActing}
              accessibilityLabel="Résoudre la perturbation"
              accessibilityRole="button"
              style={{ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: 'rgba(16,185,129,0.12)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.30)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
            >
              {isActing
                ? <ActivityIndicator size="small" color={C.success} />
                : (
                  <>
                    <MaterialCommunityIcons name="check-circle-outline" size={15} color={C.success} />
                    <Text style={{ color: C.success, fontWeight: '700', fontSize: 12 }}>Résoudre</Text>
                  </>
                )}
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => openEdit(item)}
            accessibilityLabel="Modifier la perturbation"
            accessibilityRole="button"
            hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
            style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <MaterialCommunityIcons name="pencil-outline" size={16} color={C.primary} />
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar
        title="Perturbations"
        showBack
        variant="glass"
        actions={[{ icon: 'plus', onPress: openCreate, accessibilityLabel: 'Nouvelle perturbation' }]}
      />

      {isLoading ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ backgroundColor: C.card, borderRadius: 14, padding: 14, gap: 8 }}>
              <SkeletonLoader height={14} />
              <SkeletonLoader width="70%" height={12} />
              <SkeletonLoader width="40%" height={12} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={disruptions}
          keyExtractor={(item) => item.id}
          renderItem={renderDisruption}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 120 }}
          ListEmptyComponent={<EmptyState icon="check-circle-outline" title="Aucune perturbation" message="Créez une perturbation avec le bouton +." />}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={openCreate}
        style={{ position: 'absolute', bottom: 32, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8, zIndex: 100 }}
        accessibilityLabel="Nouvelle perturbation"
      >
        <MaterialCommunityIcons name="plus" size={28} color="#030D1A" />
      </TouchableOpacity>

      {/* Create/Edit Modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(3,13,26,0.85)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: C.border }}>
            <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: C.text, fontWeight: '700', fontSize: 18 }}>
                  {editingDisruption ? 'Modifier perturbation' : 'Nouvelle perturbation'}
                </Text>
                <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                  <MaterialCommunityIcons name="close" size={24} color={C.muted} />
                </TouchableOpacity>
              </View>

              <InputField
                label="Titre *"
                placeholder="Ex: Fermeture route nationale"
                value={form.title}
                onChangeText={setField('title')}
                leftIcon="alert-circle-outline"
              />

              <InputField
                label="Description *"
                placeholder="Décrivez la perturbation..."
                value={form.description}
                onChangeText={setField('description')}
                leftIcon="text"
                multiline
              />

              {/* Type selector */}
              <View style={{ gap: 8 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Type</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {DISRUPTION_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setField('type')(type)}
                      hitSlop={{ top: 7, bottom: 7, left: 0, right: 0 }}
                      accessibilityRole="button"
                      accessibilityLabel={TYPE_LABELS[type]}
                      style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, backgroundColor: form.type === type ? C.primary : 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: form.type === type ? C.primary : C.border }}
                    >
                      <Text style={{ color: form.type === type ? '#030D1A' : C.muted, fontSize: 12, fontWeight: '600' }}>
                        {TYPE_LABELS[type]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Line picker (required) */}
              <View style={{ gap: 8 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Ligne affectée *</Text>
                {linesLoading ? (
                  <ActivityIndicator size="small" color={C.primary} />
                ) : lines.length === 0 ? (
                  <Text style={{ color: C.muted, fontSize: 12 }}>Aucune ligne disponible</Text>
                ) : (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, flexDirection: 'row' }}
                  >
                    {lines.map((line) => {
                      const selected = form.affected_line_id === line.id;
                      const lineColor = line.color ?? C.primary;
                      return (
                        <TouchableOpacity
                          key={line.id}
                          onPress={() => setForm((f) => ({ ...f, affected_line_id: line.id }))}
                          hitSlop={{ top: 7, bottom: 7, left: 0, right: 0 }}
                          accessibilityRole="button"
                          accessibilityLabel={`Ligne ${line.code}`}
                          style={{
                            paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10,
                            backgroundColor: selected ? `${lineColor}22` : 'rgba(13,31,53,0.70)',
                            borderWidth: selected ? 2 : 1,
                            borderColor: selected ? lineColor : C.border,
                            flexDirection: 'row', alignItems: 'center', gap: 6,
                          }}
                        >
                          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: lineColor }} />
                          <Text style={{ color: selected ? lineColor : C.muted, fontSize: 12, fontWeight: '700' }}>
                            {line.code}
                          </Text>
                          <Text style={{ color: selected ? lineColor : C.muted, fontSize: 11, maxWidth: 100 }} numberOfLines={1}>
                            {line.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </View>

              <DateTimeInput
                label="Date de début"
                value={form.starts_at}
                onChange={setField('starts_at')}
                required
              />

              <DateTimeInput
                label="Date de fin"
                value={form.ends_at}
                onChange={setField('ends_at')}
              />

              <PrimaryButton
                label={editingDisruption ? 'Enregistrer' : 'Créer la perturbation'}
                onPress={handleSave}
                loading={saving}
                icon={editingDisruption ? 'content-save' : 'plus'}
                size="lg"
              />
              <View style={{ height: 16 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
