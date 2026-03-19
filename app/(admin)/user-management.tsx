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
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import { UserService } from '../../src/services/user.service';
import { useDebounce } from '../../src/hooks/useDebounce';
import type { User } from '../../src/types/user.types';

const C = {
  bg: '#030D1A',
  card: 'rgba(13,31,53,0.80)',
  primary: '#06B6D4',
  border: 'rgba(6,182,212,0.18)',
  text: '#F0F8FF',
  muted: '#64748b',
  danger: '#EF4444',
};

const ROLE_COLORS: Record<string, string> = {
  admin: '#8B5CF6',
  driver: '#F59E0B',
  passenger: '#06B6D4',
};

export default function UserManagementScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchUsers = useCallback(async (pageNum = 1, replace = true) => {
    setFetchError(null);
    try {
      const params: Record<string, unknown> = { page: pageNum, page_size: 20 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await UserService.list(params);
      const results = res.results ?? [];
      setUsers((prev) => replace ? results : [...prev, ...results]);
      setHasMore(!!res.next);
      setPage(pageNum);
    } catch {
      setFetchError('Impossible de charger les utilisateurs. Tirez vers le bas pour réessayer.');
    }
  }, [debouncedSearch]);

  useEffect(() => {
    setIsLoading(true);
    fetchUsers(1, true).finally(() => setIsLoading(false));
  }, [fetchUsers]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchUsers(1, true);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    await fetchUsers(page + 1, false);
    setIsLoadingMore(false);
  };

  const handleToggleActive = (user: User) => {
    const isActive = user.status === 'active';
    const action = isActive ? 'Suspendre' : 'Activer';
    const name = `${user.first_name} ${user.last_name}`.trim() || user.email;

    Alert.alert(
      `${action} l'utilisateur`,
      `${action} ${name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: action, style: isActive ? 'destructive' : 'default',
          onPress: async () => {
            setActionLoadingId(user.id);
            try {
              const newIsActive = !isActive;
              await apiClient.patch(ENDPOINTS.USERS.DETAIL(user.id), { is_active: newIsActive });
              setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: (newIsActive ? 'active' : 'inactive') as User['status'] } : u));
            } catch {
              Alert.alert('Erreur', `Impossible de ${action.toLowerCase()} cet utilisateur.`);
            } finally {
              setActionLoadingId(null);
            }
          },
        },
      ],
    );
  };

  const getInitials = (user: User) => {
    const f = user.first_name?.charAt(0) ?? '';
    const l = user.last_name?.charAt(0) ?? '';
    return (f + l).toUpperCase() || (user.email?.charAt(0).toUpperCase() ?? '?');
  };

  const renderUser = ({ item }: { item: User }) => {
    const isActing = actionLoadingId === item.id;
    const isActive = item.status === 'active';
    const roleColor = ROLE_COLORS[item.role] ?? C.primary;

    return (
      <GlassCard style={{ marginHorizontal: 16, marginBottom: 10, padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {/* Avatar */}
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: `${roleColor}22`, borderWidth: 1.5, borderColor: roleColor, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: roleColor, fontWeight: '800', fontSize: 15 }}>{getInitials(item)}</Text>
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.text, fontWeight: '700', fontSize: 14 }}>
              {item.first_name} {item.last_name}
            </Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>{item.email}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <View style={{ backgroundColor: `${roleColor}22`, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
                <Text style={{ color: roleColor, fontSize: 10, fontWeight: '700', textTransform: 'capitalize' }}>{item.role}</Text>
              </View>
              <StatusBadge status={item.status} />
            </View>
          </View>

          <TouchableOpacity
            onPress={() => handleToggleActive(item)}
            disabled={isActing}
            accessibilityRole="button"
            accessibilityLabel={isActive ? 'Suspendre l\'utilisateur' : 'Activer l\'utilisateur'}
            style={{
              paddingHorizontal: 12, borderRadius: 10,
              backgroundColor: isActive ? 'rgba(100,116,139,0.12)' : 'rgba(6,182,212,0.12)',
              borderWidth: 1,
              borderColor: isActive ? 'rgba(100,116,139,0.25)' : 'rgba(6,182,212,0.30)',
              alignItems: 'center', justifyContent: 'center', minWidth: 80, minHeight: 44,
            }}
          >
            {isActing ? (
              <ActivityIndicator size="small" color={isActive ? '#64748b' : C.primary} />
            ) : (
              <Text style={{ color: isActive ? '#64748b' : C.primary, fontWeight: '700', fontSize: 12 }}>
                {isActive ? 'Suspendre' : 'Activer'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <AppBar title="Gestion des utilisateurs" showBack variant="glass" />

      <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,31,53,0.70)', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 8 }}>
          <MaterialCommunityIcons name="magnify" size={18} color={C.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher par nom ou email..."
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
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderUser}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 40 }}
          ListEmptyComponent={fetchError
            ? <EmptyState icon="wifi-off" title="Erreur de chargement" message={fetchError} />
            : <EmptyState icon="account-group" title="Aucun utilisateur" message="Aucun résultat pour cette recherche." />
          }
          ListFooterComponent={isLoadingMore ? <ActivityIndicator color={C.primary} style={{ marginVertical: 16 }} /> : null}
        />
      )}
    </SafeAreaView>
  );
}
