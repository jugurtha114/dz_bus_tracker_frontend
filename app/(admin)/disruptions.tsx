import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, Modal,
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
import { DisruptionService } from '../../src/services/disruption.service';
import { LineService } from '../../src/services/line.service';
import type { ServiceDisruption, DisruptionType, DisruptionSeverity } from '../../src/types/disruption.types';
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

const SEVERITY_COLORS: Record<DisruptionSeverity, string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
};

const SEVERITY_LABELS: Record<DisruptionSeverity, string> = {
  low: 'Faible',
  medium: 'Moyen',
  high: 'Élevé',
};

const TYPE_LABELS: Record<DisruptionType, string> = {
  road_closure: 'Route fermée',
  accident: 'Accident',
  maintenance: 'Maintenance',
  weather: 'Météo',
  event: 'Événement',
  other: 'Autre',
};

const DISRUPTION_TYPES: DisruptionType[] = ['road_closure', 'accident', 'maintenance', 'weather', 'event', 'other'];
const SEVERITIES: DisruptionSeverity[] = ['low', 'medium', 'high'];

interface DisruptionForm {
  title: string;
  description: string;
  type: DisruptionType;
  severity: DisruptionSeverity;
  affected_line_id: string;
  starts_at: string;
  ends_at: string;
}

const EMPTY_FORM: DisruptionForm = {
  title: '',
  description: '',
  type: 'other',
  severity: 'medium',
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
      severity: d.severity,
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
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        severity: form.severity,
        affected_lines: form.affected_line_id ? [form.affected_line_id] : [],
        ...(form.starts_at ? { starts_at: form.starts_at } : {}),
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
    const sevColor = SEVERITY_COLORS[item.severity] ?? C.muted;

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: `${sevColor}18`, borderWidth: 1, borderColor: `${sevColor}44`, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
            <MaterialCommunityIcons name="alert-circle-outline" size={22} color={sevColor} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: C.text, fontWeight: '700', fontSize: 14, flex: 1 }}>{item.title}</Text>
              <View style={{ backgroundColor: `${sevColor}22`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                <Text style={{ color: sevColor, fontSize: 10, fontWeight: '700' }}>{SEVERITY_LABELS[item.severity]}</Text>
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
              style={{ flex: 1, height: 34, borderRadius: 10, backgroundColor: 'rgba(16,185,129,0.12)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.30)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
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
                <TouchableOpacity onPress={() => setShowModal(false)}>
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
                      style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, backgroundColor: form.type === type ? C.primary : 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: form.type === type ? C.primary : C.border }}
                    >
                      <Text style={{ color: form.type === type ? '#030D1A' : C.muted, fontSize: 12, fontWeight: '600' }}>
                        {TYPE_LABELS[type]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Severity selector */}
              <View style={{ gap: 8 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Sévérité</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {SEVERITIES.map((sev) => {
                    const col = SEVERITY_COLORS[sev];
                    const selected = form.severity === sev;
                    return (
                      <TouchableOpacity
                        key={sev}
                        onPress={() => setField('severity')(sev)}
                        style={{ flex: 1, height: 42, borderRadius: 10, backgroundColor: selected ? `${col}22` : 'rgba(13,31,53,0.70)', borderWidth: selected ? 2 : 1, borderColor: selected ? col : C.border, alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Text style={{ color: selected ? col : C.muted, fontWeight: '700', fontSize: 12 }}>{SEVERITY_LABELS[sev]}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Line picker */}
              <View style={{ gap: 8 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Ligne affectée</Text>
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
                    {/* "None" option */}
                    <TouchableOpacity
                      onPress={() => setForm((f) => ({ ...f, affected_line_id: '' }))}
                      style={{
                        paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10,
                        backgroundColor: form.affected_line_id === '' ? 'rgba(100,116,139,0.30)' : 'rgba(13,31,53,0.70)',
                        borderWidth: 1,
                        borderColor: form.affected_line_id === '' ? '#64748b' : C.border,
                      }}
                    >
                      <Text style={{ color: form.affected_line_id === '' ? '#94A3B8' : C.muted, fontSize: 12, fontWeight: '600' }}>
                        Aucune
                      </Text>
                    </TouchableOpacity>
                    {lines.map((line) => {
                      const selected = form.affected_line_id === line.id;
                      const lineColor = line.color ?? C.primary;
                      return (
                        <TouchableOpacity
                          key={line.id}
                          onPress={() => setForm((f) => ({ ...f, affected_line_id: line.id }))}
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

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Début (ISO)"
                    placeholder="2024-01-15T08:00:00"
                    value={form.starts_at}
                    onChangeText={setField('starts_at')}
                    leftIcon="calendar-start"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Fin (ISO)"
                    placeholder="2024-01-15T18:00:00"
                    value={form.ends_at}
                    onChangeText={setField('ends_at')}
                    leftIcon="calendar-end"
                  />
                </View>
              </View>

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
