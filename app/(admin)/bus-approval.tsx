import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Modal, Alert } from 'react-native';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { InputField } from '../../src/components/ui/InputField';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { BusService } from '../../src/services/bus.service';
import { useAdminStore } from '../../src/stores/admin.store';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Bus } from '../../src/types/bus.types';

const C = {
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
};

export default function BusApprovalScreen() {
  const removeBus = useAdminStore((s) => s.removeBus);
  const [loadingIds, setLoadingIds] = useState<Record<string, 'approve' | 'reject' | null>>({});

  // Reject with reason modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectTargetPlate, setRejectTargetPlate] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } = usePagination<Bus>(
    (page, pageSize) => BusService.getPending(page, pageSize)
  );
  useEffect(() => { initialLoad(); }, [initialLoad]);

  const handleApprove = (id: string, plate: string) => {
    Alert.alert(
      'Approuver le bus',
      `Confirmer l'approbation du bus ${plate} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Approuver',
          onPress: async () => {
            setLoadingIds((prev) => ({ ...prev, [id]: 'approve' }));
            try {
              await BusService.approve(id);
              removeBus(id);
              refresh();
            } catch {
              Alert.alert('Erreur', "Impossible d'approuver ce bus. Vérifiez votre connexion.");
            } finally {
              setLoadingIds((prev) => ({ ...prev, [id]: null }));
            }
          },
        },
      ]
    );
  };

  const openRejectModal = (bus: Bus) => {
    setRejectTargetId(bus.id);
    setRejectTargetPlate(bus.license_plate);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectTargetId) return;
    const targetId = rejectTargetId;
    setIsRejecting(true);
    try {
      await BusService.reject(targetId, rejectReason.trim() || 'Non conforme');
      removeBus(targetId);
      setShowRejectModal(false);
      setRejectTargetId(null);
      refresh();
    } catch {
      Alert.alert('Erreur', 'Impossible de rejeter ce bus. Vérifiez votre connexion.');
    } finally {
      setIsRejecting(false);
      setLoadingIds((prev) => ({ ...prev, [targetId]: null }));
    }
  };

  return (
    <ScreenContainer>
      <AppBar title="Approbation bus" showBack variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View className="px-4">
            <GlassCard className="p-4 gap-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl glass-primary items-center justify-center">
                  <MaterialCommunityIcons name="bus" size={20} color="#06B6D4" />
                </View>
                <View className="flex-1 gap-1">
                  <Text className="text-text-primary font-semibold">{item.license_plate}</Text>
                  <Text className="text-text-secondary text-xs">
                    {item.model}{item.capacity ? ` · ${item.capacity} places` : ''}
                  </Text>
                  {(item as { driver_name?: string }).driver_name && (
                    <Text className="text-text-muted text-xs">
                      Chauffeur: {(item as { driver_name?: string }).driver_name}
                    </Text>
                  )}
                </View>
                <StatusBadge status="pending" />
              </View>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => handleApprove(item.id, item.license_plate)}
                  disabled={loadingIds[item.id] != null}
                  className="flex-1 bg-primary/15 border border-primary/30 py-2 rounded-lg items-center min-h-[44px] justify-center"
                  accessibilityLabel="Approuver le bus"
                >
                  {loadingIds[item.id] === 'approve' ? (
                    <ActivityIndicator size="small" color="#06B6D4" />
                  ) : (
                    <View className="flex-row items-center gap-1">
                      <MaterialCommunityIcons name="check" size={16} color="#06B6D4" />
                      <Text className="text-primary text-sm font-semibold">Approuver</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => openRejectModal(item)}
                  disabled={loadingIds[item.id] != null}
                  className="flex-1 bg-red-500/10 border border-red-500/30 py-2 rounded-lg items-center min-h-[44px] justify-center"
                  accessibilityLabel="Rejeter le bus"
                >
                  {loadingIds[item.id] === 'reject' ? (
                    <ActivityIndicator size="small" color="#ef4444" />
                  ) : (
                    <View className="flex-row items-center gap-1">
                      <MaterialCommunityIcons name="close" size={16} color="#ef4444" />
                      <Text className="text-red-400 text-sm font-semibold">Rejeter</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </GlassCard>
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading} error={error} hasMore={hasMore}
        onLoadMore={loadMore} onRefresh={refresh} isRefreshing={isRefreshing}
        emptyTitle="Aucun bus en attente" emptyIcon="bus-alert"
        emptyMessage="Tous les bus ont été traités."
        estimatedItemSize={130} contentContainerStyle={{ paddingTop: 12 }}
      />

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

            <View style={{ backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 10, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="bus" size={24} color={C.danger} />
              <Text style={{ color: C.text, fontWeight: '600' }}>{rejectTargetPlate}</Text>
            </View>

            <InputField
              label="Raison du rejet (optionnel)"
              placeholder="Ex: Documents d'immatriculation non conformes"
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
