import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Anomaly } from '@app-types/tracking.types';

export const AnomalyService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Anomaly>> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.ANOMALIES, { params });
    return data;
  },

  async getById(id: string): Promise<Anomaly> {
    const { data } = await apiClient.get(ENDPOINTS.TRACKING.ANOMALY_DETAIL(id));
    return data;
  },

  async resolve(id: string): Promise<Anomaly> {
    const { data } = await apiClient.post(ENDPOINTS.TRACKING.RESOLVE_ANOMALY(id));
    return data;
  },
};
