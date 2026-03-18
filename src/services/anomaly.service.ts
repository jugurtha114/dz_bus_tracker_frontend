import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Anomaly } from '@app-types/tracking.types';

// Backend returns `resolved` (boolean). Normalize to frontend `status` field.
function mapAnomaly(raw: Record<string, unknown>): Anomaly {
  return {
    ...(raw as Omit<Anomaly, 'status'>),
    resolved: Boolean(raw.resolved),
    status: raw.resolved ? 'resolved' : 'open',
  } as Anomaly;
}

export const AnomalyService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Anomaly>> {
    // Backend filters by `resolved` boolean, not `status` string
    const mappedParams = { ...params };
    if ('status' in mappedParams) {
      mappedParams.resolved = mappedParams.status === 'resolved' ? 'true' : 'false';
      delete mappedParams.status;
    }
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.ANOMALIES, { params: mappedParams });
    const results = (data.results ?? data ?? []).map(mapAnomaly);
    return { ...data, results };
  },

  async getById(id: string): Promise<Anomaly> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.ANOMALY_DETAIL(id));
    return mapAnomaly(data);
  },

  async resolve(id: string): Promise<Anomaly> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.RESOLVE_ANOMALY(id));
    return mapAnomaly(data);
  },
};
