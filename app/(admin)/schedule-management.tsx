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
import { ScheduleService } from '../../src/services/schedule.service';
import { LineService } from '../../src/services/line.service';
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

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

interface Schedule {
  id: string;
  line: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  frequency_minutes?: number;
  is_active: boolean;
}

interface ScheduleForm {
  line: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
}
const EMPTY_FORM: ScheduleForm = { line: '', day_of_week: 1, start_time: '', end_time: '' };

export default function ScheduleManagementScreen() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [lineNames, setLineNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [form, setForm] = useState<ScheduleForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchSchedules = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const res = await ScheduleService.list({ page: pageNum, page_size: 20 });
      const results = (res.results ?? []) as Schedule[];
      setSchedules((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!(res as any).next);
      setPage(pageNum);
    } catch {
      /* keep state */
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      fetchSchedules(1, true),
      LineService.list({ page_size: 200 }).then((res) => {
        const results = res.results ?? [];
        setLines(results);
        const map: Record<string, string> = {};
        results.forEach((l) => { map[l.id] = l.code || l.name; });
        setLineNames(map);
      }).catch(() => {}),
    ]).finally(() => setIsLoading(false));
  }, [fetchSchedules]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchSchedules(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchSchedules(page + 1, false);
    setIsLoadingMore(false);
  };

  const openCreate = () => {
    setEditingSchedule(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setForm({
      line: schedule.line,
      day_of_week: schedule.day_of_week,
      start_time: schedule.start_time,
      end_time: schedule.end_time,
    });
    setShowModal(true);
  };

  const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

  const handleSave = async () => {
    if (!form.line || !form.start_time || !form.end_time) {
      Alert.alert('Champs requis', 'Ligne, heure de départ et arrivée sont obligatoires.');
      return;
    }
    if (!TIME_RE.test(form.start_time) || !TIME_RE.test(form.end_time)) {
      Alert.alert('Format invalide', 'Les heures doivent être au format HH:MM (ex: 08:30).');
      return;
    }
    if (form.start_time >= form.end_time) {
      Alert.alert('Horaire invalide', "L'heure d'arrivée doit être après l'heure de départ.");
      return;
    }
    setSaving(true);
    try {
      if (editingSchedule) {
        const updated = await ScheduleService.update(editingSchedule.id, form as any);
        setSchedules((prev) => prev.map((s) => s.id === editingSchedule.id ? { ...s, ...updated } : s));
      } else {
        const created = await ScheduleService.create(form as any);
        setSchedules((prev) => [created as any, ...prev]);
      }
      setShowModal(false);
    } catch {
      Alert.alert('Erreur', "Impossible de sauvegarder l'horaire.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (schedule: Schedule) => {
    Alert.alert(
      "Supprimer l'horaire",
      `Supprimer cet horaire (${DAYS[schedule.day_of_week]} ${schedule.start_time}) ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            setActionLoadingId(schedule.id);
            try {
              await ScheduleService.delete(schedule.id);
              setSchedules((prev) => prev.filter((s) => s.id !== schedule.id));
            } catch {
              Alert.alert('Erreur', "Impossible de supprimer cet horaire.");
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ],
    );
  };

  const setField = (key: keyof ScheduleForm) => (val: string | number) =>
    setForm((f) => ({ ...f, [key]: val }));

  const renderSchedule = ({ item }: { item: Schedule }) => {
    const isActing = actionLoadingId === item.id;
    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.primary, fontSize: 11, fontWeight: '800' }}>{DAYS[item.day_of_week]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>
              {item.start_time} → {item.end_time}
            </Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>
              Ligne {lineNames[item.line] ?? item.line?.substring(0, 8) ?? '-'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: item.is_active ? C.primary : C.muted }} />
            <TouchableOpacity
              onPress={() => openEdit(item)}
              accessibilityLabel="Modifier l'horaire"
              accessibilityRole="button"
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
            >
              <MaterialCommunityIcons name="pencil-outline" size={16} color={C.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDelete(item)}
              disabled={isActing}
              accessibilityLabel="Supprimer l'horaire"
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
        title="Gestion des horaires"
        showBack
        variant="glass"
        actions={[{ icon: 'plus', onPress: openCreate, accessibilityLabel: 'Ajouter un horaire' }]}
      />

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
          data={schedules}
          keyExtractor={(item) => item.id}
          renderItem={renderSchedule}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 100 }}
          ListEmptyComponent={<EmptyState icon="calendar-blank" title="Aucun horaire" message="Créez un horaire avec le bouton +." />}
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={openCreate}
        style={{ position: 'absolute', bottom: 32, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
        accessibilityLabel="Ajouter un horaire"
      >
        <MaterialCommunityIcons name="plus" size={28} color="#030D1A" />
      </TouchableOpacity>

      {/* Create/Edit Modal */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(3,13,26,0.85)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: C.border }}>
            <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: C.text, fontWeight: '700', fontSize: 18 }}>{editingSchedule ? 'Modifier horaire' : 'Nouvel horaire'}</Text>
                <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                  <MaterialCommunityIcons name="close" size={24} color={C.muted} />
                </TouchableOpacity>
              </View>

              {/* Line selector */}
              <View style={{ gap: 6 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Ligne *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {lines.map((l) => (
                    <TouchableOpacity
                      key={l.id}
                      onPress={() => setField('line')(l.id)}
                      hitSlop={{ top: 5, bottom: 5, left: 0, right: 0 }}
                      accessibilityRole="button"
                      accessibilityLabel={`Ligne ${l.code}`}
                      style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: form.line === l.id ? C.primary : 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: form.line === l.id ? C.primary : C.border }}
                    >
                      <Text style={{ color: form.line === l.id ? '#030D1A' : C.text, fontWeight: '600', fontSize: 13 }}>{l.code}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Day selector */}
              <View style={{ gap: 6 }}>
                <Text style={{ color: '#94A3B8', fontSize: 13, fontWeight: '600' }}>Jour *</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {DAYS.map((day, idx) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => setField('day_of_week')(idx)}
                      style={{ flex: 1, minHeight: 44, borderRadius: 8, backgroundColor: form.day_of_week === idx ? C.primary : 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: form.day_of_week === idx ? C.primary : C.border, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ color: form.day_of_week === idx ? '#030D1A' : C.muted, fontWeight: '700', fontSize: 11 }}>{day}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <InputField label="Heure départ *" placeholder="Ex: 07:30" value={form.start_time} onChangeText={setField('start_time') as (v: string) => void} leftIcon="clock-start" />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Heure arrivée *" placeholder="Ex: 08:15" value={form.end_time} onChangeText={setField('end_time') as (v: string) => void} leftIcon="clock-end" />
                </View>
              </View>

              <PrimaryButton label={editingSchedule ? 'Enregistrer' : "Créer l'horaire"} onPress={handleSave} loading={saving} icon={editingSchedule ? 'content-save' : 'plus'} size="lg" />
              <View style={{ height: 16 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
