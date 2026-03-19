import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { AppBar } from '../../src/components/ui/AppBar';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { PaginatedList } from '../../src/components/shared/PaginatedList';
import { usePagination } from '../../src/hooks/usePagination';
import { TrackingService } from '../../src/services/tracking.service';
import apiClient from '../../src/api/client';
import { ENDPOINTS } from '../../src/api/endpoints';
import type { WaitingReport } from '../../src/types/tracking.types';

const statusConfig: Record<WaitingReport['verification_status'], { label: string; color: string; icon: string }> = {
  pending:           { label: 'En attente',        color: '#F59E0B', icon: 'clock-outline' },
  correct:           { label: 'Correct',            color: '#10B981', icon: 'check-circle' },
  incorrect:         { label: 'Incorrect',          color: '#EF4444', icon: 'close-circle' },
  partially_correct: { label: 'Partiellement',      color: '#06B6D4', icon: 'check-circle-outline' },
};

function ReportCard({ report }: { report: WaitingReport }) {
  const cfg = statusConfig[report.verification_status] ?? statusConfig.pending;
  return (
    <GlassCard style={{ padding: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(6,182,212,0.10)', borderWidth: 1, borderColor: 'rgba(6,182,212,0.20)', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <MaterialCommunityIcons name="map-marker" size={18} color="#06B6D4" />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: '#F0F8FF', fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
            {report.stop_details?.name ?? 'Arrêt inconnu'}
          </Text>
          <Text style={{ color: '#64748b', fontSize: 12 }}>
            {new Date(report.created_at).toLocaleDateString('fr-DZ', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${cfg.color}18`, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
          <MaterialCommunityIcons name={cfg.icon as never} size={11} color={cfg.color} />
          <Text style={{ color: cfg.color, fontSize: 10, fontWeight: '700' }}>{cfg.label}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <MaterialCommunityIcons name="account-group" size={14} color="#64748b" />
          <Text style={{ color: '#94a3b8', fontSize: 12 }}>{report.reported_count} signalé{report.reported_count > 1 ? 's' : ''}</Text>
        </View>
        {report.actual_count != null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <MaterialCommunityIcons name="account-check" size={14} color="#10B981" />
            <Text style={{ color: '#10B981', fontSize: 12 }}>{report.actual_count} réel{report.actual_count > 1 ? 's' : ''}</Text>
          </View>
        )}
      </View>
    </GlassCard>
  );
}

function StatMini({ icon, label, value, color = '#06B6D4' }: { icon: string; label: string; value: string; color?: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1, gap: 4 }}>
      <MaterialCommunityIcons name={icon as never} size={18} color={color} />
      <Text style={{ color: '#F0F8FF', fontWeight: '800', fontSize: 20 }}>{value}</Text>
      <Text style={{ color: '#64748b', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</Text>
    </View>
  );
}

export default function ActivityScreen() {
  const [totalCount, setTotalCount] = useState(0);

  const { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad } =
    usePagination<WaitingReport>((page, pageSize) =>
      TrackingService.getWaitingReports({ page, page_size: pageSize })
    );

  useEffect(() => {
    initialLoad();
    apiClient
      .get(ENDPOINTS.TRACKING.WAITING_REPORTS, { params: { page_size: 1 } })
      .then(({ data: d }) => setTotalCount(d.count ?? 0))
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verifiedCount = data.filter((r) => r.verification_status === 'correct' || r.verification_status === 'partially_correct').length;

  const header: React.ReactElement | undefined =
    totalCount > 0 ? (
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <GlassCard style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <StatMini icon="map-marker-alert" label="Signalements" value={String(totalCount)} />
            <View style={{ width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <StatMini icon="check-circle-outline" label="Vérifiés" value={String(verifiedCount)} color="#10B981" />
            <View style={{ width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <StatMini
              icon="clock-outline"
              label="En attente"
              value={String(data.filter((r) => r.verification_status === 'pending').length)}
              color="#F59E0B"
            />
          </View>
        </GlassCard>
      </View>
    ) : undefined;

  return (
    <ScreenContainer>
      <AppBar title="Mon activité" variant="glass" />
      <PaginatedList
        data={data}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16, paddingVertical: 3 }}>
            <ReportCard report={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        error={error}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        emptyTitle="Aucun signalement"
        emptyMessage="Vos signalements d'attente apparaîtront ici."
        emptyIcon="map-marker-alert-outline"
        estimatedItemSize={100}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </ScreenContainer>
  );
}
