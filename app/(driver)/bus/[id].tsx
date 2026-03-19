import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../../src/components/ui/AppBar';
import { GlassCard } from '../../../src/components/ui/GlassCard';
import { InputField } from '../../../src/components/ui/InputField';
import { PrimaryButton } from '../../../src/components/ui/PrimaryButton';
import { StatusBadge } from '../../../src/components/ui/StatusBadge';
import { SkeletonLoader } from '../../../src/components/ui/SkeletonLoader';
import { BusService } from '../../../src/services/bus.service';
import type { Bus } from '../../../src/types/bus.types';

const C = {
  bg: '#030D1A',
  primary: '#06B6D4',
  text: '#F0F8FF',
  muted: '#64748b',
  card: 'rgba(13,31,53,0.80)',
  border: 'rgba(6,182,212,0.18)',
};

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' }}>
      <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(6,182,212,0.08)', alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon as never} size={16} color={C.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.muted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
        <Text style={{ color: C.text, fontSize: 14, fontWeight: '600', marginTop: 1 }}>{value}</Text>
      </View>
    </View>
  );
}

export default function BusDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [bus, setBus] = useState<Bus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Editable fields
  const [model, setModel] = useState('');
  const [capacity, setCapacity] = useState('');

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    BusService.getById(id)
      .then((b) => {
        setBus(b);
        setModel(b.model ?? '');
        setCapacity(String(b.capacity ?? ''));
      })
      .catch(() => Alert.alert('Erreur', 'Impossible de charger les infos du bus.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    const cap = parseInt(capacity, 10);
    if (capacity.trim() && (isNaN(cap) || cap <= 0)) {
      Alert.alert('Valeur invalide', 'La capacité doit être un nombre supérieur à 0.');
      return;
    }
    setIsSaving(true);
    try {
      const updated = await BusService.update(id, {
        model,
        capacity: !isNaN(cap) && cap > 0 ? cap : bus?.capacity,
      } as any);
      setBus(updated);
      setIsEditing(false);
      Alert.alert('Succès', 'Les informations du bus ont été mises à jour.');
    } catch (err: unknown) {
      const e = err as { detail?: string; errors?: Record<string, string[]>; message?: string };
      const msg = e.detail ?? e.errors?.model?.[0] ?? e.message ?? 'Impossible de mettre à jour.';
      Alert.alert('Erreur', msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (bus) {
      setModel(bus.model ?? '');
      setCapacity(String(bus.capacity ?? ''));
    }
    setIsEditing(false);
  };

  const statusLabel: Record<string, string> = {
    active: 'Actif',
    inactive: 'Inactif',
    maintenance: 'En maintenance',
    pending_approval: 'En attente d\'approbation',
  };

  const statusBadgeStatus: Record<string, string> = {
    active: 'active',
    inactive: 'inactive',
    maintenance: 'maintenance',
    pending_approval: 'pending',
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <AppBar title="Détails du bus" showBack variant="glass" />
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonLoader height={120} borderRadius={14} />
          <SkeletonLoader height={200} borderRadius={14} />
        </View>
      </SafeAreaView>
    );
  }

  if (!bus) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <AppBar title="Détails du bus" showBack variant="glass" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <MaterialCommunityIcons name="bus-alert" size={48} color={C.muted} />
          <Text style={{ color: C.muted, fontSize: 15 }}>Bus introuvable</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <AppBar
        title="Détails du bus"
        showBack
        variant="glass"
        actions={[
          {
            icon: isEditing ? 'close' : 'pencil-outline',
            onPress: isEditing ? handleCancelEdit : () => setIsEditing(true),
            accessibilityLabel: isEditing ? 'Annuler' : 'Modifier',
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header card */}
        <GlassCard variant="primary" style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: 'rgba(6,182,212,0.12)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.3)', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name="bus" size={28} color={C.primary} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: C.primary, fontSize: 22, fontWeight: '900', letterSpacing: 1.5 }}>
                {bus.license_plate}
              </Text>
              <Text style={{ color: C.muted, fontSize: 13 }}>{bus.model || 'Modèle non spécifié'}</Text>
            </View>
            <StatusBadge status={(statusBadgeStatus[bus.status] ?? 'inactive') as any} label={statusLabel[bus.status] ?? bus.status} />
          </View>
        </GlassCard>

        {/* Bus info */}
        <GlassCard style={{ padding: 16 }}>
          <Text style={{ color: C.text, fontWeight: '700', fontSize: 15, marginBottom: 12 }}>Informations</Text>
          <InfoRow icon="card-text-outline" label="Immatriculation" value={bus.license_plate} />
          <InfoRow icon="account-group-outline" label="Capacité" value={`${bus.capacity} passagers`} />
          <InfoRow icon="car-clock" label="Passagers actuels" value={String(bus.passenger_count ?? 0)} />
          <InfoRow icon="map-marker-radius" label="Position" value={bus.latitude != null ? `${bus.latitude.toFixed(4)}, ${bus.longitude?.toFixed(4)}` : 'Non disponible'} />
          {bus.speed != null && (
            <InfoRow icon="speedometer" label="Vitesse" value={`${Math.round(bus.speed)} km/h`} />
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(6,182,212,0.08)', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialCommunityIcons name="circle" size={16} color={bus.status === 'active' ? '#22C55E' : C.muted} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.muted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>Statut</Text>
              <StatusBadge status={(statusBadgeStatus[bus.status] ?? 'inactive') as any} label={statusLabel[bus.status] ?? bus.status} />
            </View>
          </View>
        </GlassCard>

        {/* Edit form */}
        {isEditing && (
          <GlassCard style={{ padding: 16, gap: 14 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15, marginBottom: 4 }}>Modifier les informations</Text>
            <InputField
              label="Modèle"
              placeholder="Ex: Mercedes Sprinter"
              value={model}
              onChangeText={setModel}
              leftIcon="bus-side"
            />
            <InputField
              label="Capacité (passagers)"
              placeholder="Ex: 30"
              value={capacity}
              onChangeText={setCapacity}
              keyboardType="numeric"
              leftIcon="account-group-outline"
            />
            <PrimaryButton
              label="Enregistrer les modifications"
              onPress={handleSave}
              loading={isSaving}
              icon="content-save-outline"
            />
          </GlassCard>
        )}

        {/* Pending status notice */}
        {bus.status === 'pending_approval' && (
          <GlassCard style={{ padding: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderColor: 'rgba(245,158,11,0.3)', borderWidth: 1 }}>
            <MaterialCommunityIcons name="clock-alert-outline" size={20} color="#F59E0B" style={{ marginTop: 1 }} />
            <Text style={{ color: '#F59E0B', fontSize: 13, flex: 1, lineHeight: 19 }}>
              Ce bus est en attente d'approbation par un administrateur. Vous ne pouvez pas l'utiliser tant qu'il n'est pas approuvé.
            </Text>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
