import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { StatusBadge } from '../../src/components/ui/StatusBadge';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { SkeletonLoader } from '../../src/components/ui/SkeletonLoader';
import { DriverService } from '../../src/services/driver.service';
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
};

export default function DriverManagementScreen() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchDrivers = useCallback(async (pageNum = 1, replace = true) => {
    try {
      const params: Record<string, unknown> = { page: pageNum, page_size: 20 };
      if (search.trim()) params.search = search.trim();
      const res = await DriverService.list(params);
      const results = res.results ?? [];
      setDrivers((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!res.next);
      setPage(pageNum);
    } catch {
      /* keep state */
    }
  }, [search]);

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

  const handleSuspend = (driver: Driver) => {
    const name = `${driver.user_details?.first_name ?? ''} ${driver.user_details?.last_name ?? ''}`.trim();
    Alert.alert(
      'Suspendre le chauffeur',
      `Suspendre ${name || 'ce chauffeur'} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Suspendre', style: 'destructive',
          onPress: async () => {
            setActionLoadingId(driver.id);
            try {
              await DriverService.suspend(driver.id, 'Suspendu par admin');
              setDrivers((prev) => prev.map((d) => d.id === driver.id ? { ...d, status: 'suspended' } : d));
            } catch {
              Alert.alert('Erreur', 'Impossible de suspendre ce chauffeur.');
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ],
    );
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
    const name = `${item.user_details?.first_name ?? ''} ${item.user_details?.last_name ?? ''}`.trim() || 'Chauffeur';
    const stars = Math.round(item.rating ?? 0);

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="account-tie" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{name}</Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>Permis: {item.license_number}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <MaterialCommunityIcons key={s} name={s <= stars ? 'star' : 'star-outline'} size={12} color={s <= stars ? C.warn : C.muted} />
              ))}
              <Text style={{ color: C.muted, fontSize: 11, marginLeft: 2 }}>{(item.rating ?? 0).toFixed(1)}</Text>
            </View>
          </View>
          <StatusBadge status={getStatusBadge(item.status)} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {isPending && (
            <TouchableOpacity
              onPress={() => handleApprove(item)}
              disabled={isActing}
              style={{ flex: 1, height: 36, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.15)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.35)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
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
          )}
          {isApproved && (
            <TouchableOpacity
              onPress={() => handleSuspend(item)}
              disabled={isActing}
              style={{ flex: 1, height: 36, borderRadius: 10, backgroundColor: 'rgba(100,116,139,0.10)', borderWidth: 1, borderColor: 'rgba(100,116,139,0.25)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}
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
            style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(6,182,212,0.08)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
            onPress={() => Alert.alert(name, `Email: ${item.user_details?.email ?? '-'}\nTél: ${item.user_details?.phone ?? '-'}\nPermis: ${item.license_number}\nTrajets: ${item.total_trips ?? 0}`)}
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

      <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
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
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color={C.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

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
    </SafeAreaView>
  );
}
