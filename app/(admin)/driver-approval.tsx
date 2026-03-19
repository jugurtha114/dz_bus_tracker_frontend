import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Modal, Alert } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { InputField } from '../../src/components/ui/InputField';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { DriverService } from '../../src/services/driver.service';
import { useAdminStore } from '../../src/stores/admin.store';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Driver } from '../../src/types/driver.types';

const C = {
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
  warn: '#F59E0B',
};

export default function DriverApprovalScreen() {
  const removeDriver = useAdminStore((s) => s.removeDriver);
  const [loadingIds, setLoadingIds] = useState<Record<string, 'approve' | 'reject' | null>>({});

  // Reject with reason modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<Driver | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Driver>(
    (page, pageSize) => DriverService.getPending(page, pageSize)
  );
  useEffect(() => { initialLoad(); }, [initialLoad]);

  const handleApprove = (id: string, name: string) => {
    Alert.alert(
      'Approuver le chauffeur',
      `Confirmer l'approbation de ${name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Approuver',
          onPress: async () => {
            setLoadingIds((prev) => ({ ...prev, [id]: 'approve' }));
            try {
              await DriverService.approve(id);
              removeDriver(id);
              refresh();
            } catch {
              Alert.alert('Erreur', "Impossible d'approuver ce chauffeur. Vérifiez votre connexion.");
            } finally {
              setLoadingIds((prev) => ({ ...prev, [id]: null }));
            }
          },
        },
      ]
    );
  };

  const openRejectModal = (driver: Driver) => {
    setRejectTarget(driver);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    setIsRejecting(true);
    setLoadingIds((prev) => ({ ...prev, [rejectTarget.id]: 'reject' }));
    try {
      await DriverService.reject(rejectTarget.id, rejectReason.trim() || 'Documents non conformes');
      removeDriver(rejectTarget.id);
      setShowRejectModal(false);
      setRejectTarget(null);
      refresh();
    } catch {
      Alert.alert('Erreur', 'Impossible de rejeter ce chauffeur. Vérifiez votre connexion.');
    } finally {
      setIsRejecting(false);
      if (rejectTarget) setLoadingIds((prev) => ({ ...prev, [rejectTarget.id]: null }));
    }
  };

  const getDriverName = (driver: Driver): string => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = driver as any;
    if (driver.user_details) {
      return `${driver.user_details.first_name} ${driver.user_details.last_name}`.trim();
    }
    return raw.full_name ?? 'Chauffeur';
  };

  const renderDriverItem = ({ item }: { item: Driver }) => {
    const name = getDriverName(item);
    const isLoading = loadingIds[item.id] != null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = item as any;
    const rating = typeof item.rating === 'string' ? parseFloat(item.rating) : (item.rating ?? 0);
    const stars = Math.round(rating);

    return (
      <GlassCard className="p-4 gap-3">
        <View className="flex-row items-center gap-3">
          <View className="w-11 h-11 rounded-full items-center justify-center" style={{ backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border }}>
            <MaterialCommunityIcons name="account-tie" size={22} color={C.primary} />
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-text-primary font-semibold text-sm">{name}</Text>
            <Text className="text-text-secondary text-xs">
              Permis: {item.driver_license_number ?? '-'}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <MaterialCommunityIcons key={s} name={s <= stars ? 'star' : 'star-outline'} size={11} color={s <= stars ? C.warn : C.muted} />
              ))}
              <Text style={{ color: C.muted, fontSize: 10, marginLeft: 2 }}>{rating.toFixed(1)}</Text>
            </View>
          </View>
          <StatusBadge status={item.status === 'pending_approval' || raw.status === 'pending' ? 'pending' : item.status as 'approved' | 'rejected' | 'suspended'} />
        </View>

        <View className="flex-row gap-2 pt-1">
          <TouchableOpacity
            onPress={() => handleApprove(item.id, name)}
            disabled={isLoading}
            className="flex-1 bg-primary/15 border border-primary/30 py-2 rounded-lg items-center min-h-[44px] justify-center"
            accessibilityLabel="Approuver le chauffeur"
          >
            {loadingIds[item.id] === 'approve' ? (
              <ActivityIndicator size="small" color="#06B6D4" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <MaterialCommunityIcons name="check" size={16} color="#06B6D4" />
                <Text className="text-primary text-sm font-semibold">Approuver</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => openRejectModal(item)}
            disabled={isLoading}
            className="flex-1 bg-red-500/10 border border-red-500/30 py-2 rounded-lg items-center min-h-[44px] justify-center"
            accessibilityLabel="Rejeter le chauffeur"
          >
            {loadingIds[item.id] === 'reject' ? (
              <ActivityIndicator size="small" color="#ef4444" />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <MaterialCommunityIcons name="close" size={16} color="#ef4444" />
                <Text className="text-red-400 text-sm font-semibold">Rejeter</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  return (
    <ScreenContainer>
      <AppBar title="Approbation chauffeurs" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            {renderDriverItem({ item })}
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucune demande en attente" emptyIcon="account-check-outline"
        emptyMessage="Tous les chauffeurs ont été traités."
        estimatedItemSize={150} contentContainerStyle={{ paddingTop: 12 }}
      />

      {/* Reject with Reason Modal */}
      <Modal visible={showRejectModal} transparent animationType="fade" onRequestClose={() => setShowRejectModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#060F1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: 'rgba(6,182,212,0.2)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>Rejeter le chauffeur</Text>
              <TouchableOpacity onPress={() => setShowRejectModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Fermer" accessibilityRole="button">
                <MaterialCommunityIcons name="close" size={24} color={C.muted} />
              </TouchableOpacity>
            </View>

            {rejectTarget && (
              <View style={{ backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 10, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MaterialCommunityIcons name="account-tie" size={24} color={C.danger} />
                <View>
                  <Text style={{ color: C.text, fontWeight: '700' }}>{getDriverName(rejectTarget)}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>Permis: {rejectTarget.driver_license_number ?? '–'}</Text>
                </View>
              </View>
            )}

            <InputField
              label="Raison du rejet (optionnel)"
              placeholder="Ex: Documents non conformes, permis expiré..."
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
    </ScreenContainer>
  );
}
