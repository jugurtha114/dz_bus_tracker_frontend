import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { ServiceDisruption, CreateDisruptionPayload } from '@app-types/disruption.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDisruption(raw: any): ServiceDisruption {
  return {
    id: raw.id,
    type: raw.disruption_type ?? raw.type ?? 'other',
    severity: raw.severity ?? 'medium',
    status: raw.is_active ? 'active' : (raw.status ?? 'resolved'),
    title: raw.title ?? '',
    description: raw.description ?? '',
    affected_lines: raw.affected_lines ?? (raw.line ? [raw.line] : []),
    affected_stops: raw.affected_stops ?? [],
    starts_at: raw.start_time ?? raw.starts_at ?? raw.created_at ?? '',
    ends_at: raw.end_time ?? raw.ends_at ?? undefined,
    created_by: raw.created_by ?? '',
    created_at: raw.created_at ?? '',
    updated_at: raw.updated_at ?? '',
  };
}

export const DisruptionService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<ServiceDisruption>> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.LIST, { params });
    return { ...data, results: (data.results ?? []).map(mapDisruption) };
  },

  async getActive(): Promise<ServiceDisruption[]> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.ACTIVE);
    const items = Array.isArray(data) ? data : (data?.results ?? []);
    return items.map(mapDisruption);
  },

  async getById(id: string): Promise<ServiceDisruption> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.DETAIL(id));
    return data;
  },

  async create(payload: CreateDisruptionPayload): Promise<ServiceDisruption> {
    const { data } = await apiClient.post(ENDPOINTS.DISRUPTIONS.CREATE, payload);
    return data;
  },

  async update(id: string, payload: Partial<ServiceDisruption>): Promise<ServiceDisruption> {
    const { data } = await apiClient.patch(ENDPOINTS.DISRUPTIONS.UPDATE(id), payload);
    return data;
  },
};
