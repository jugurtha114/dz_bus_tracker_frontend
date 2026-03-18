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

/** Map frontend ServiceDisruption fields to backend model fields */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toBackendPayload(payload: Record<string, any>): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  // Field name remapping: frontend → backend
  if ('type' in payload)         out.disruption_type = payload.type;
  if ('disruption_type' in payload) out.disruption_type = payload.disruption_type;
  if ('title' in payload)        out.title = payload.title;
  if ('description' in payload)  out.description = payload.description;
  if ('starts_at' in payload)    out.start_time = payload.starts_at;
  if ('start_time' in payload)   out.start_time = payload.start_time;
  if ('ends_at' in payload)      out.end_time = payload.ends_at || null;
  if ('end_time' in payload)     out.end_time = payload.end_time || null;

  // status: 'resolved' → is_active: false; status: 'active' → is_active: true
  if ('status' in payload)       out.is_active = payload.status === 'active';
  if ('is_active' in payload)    out.is_active = payload.is_active;

  // affected_lines (frontend array) → line (backend single FK — use first element)
  if ('affected_lines' in payload) {
    const lines = payload.affected_lines as string[];
    if (lines && lines.length > 0) out.line = lines[0];
  }
  if ('line' in payload)         out.line = payload.line;

  // severity is a frontend-only field — backend model has no severity column, skip it
  return out;
}

export const DisruptionService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<ServiceDisruption>> {
    // Translate frontend filter 'status' to backend filter 'is_active'
    const backendParams: Record<string, unknown> = { ...params };
    if ('status' in backendParams) {
      backendParams.is_active = backendParams.status === 'active';
      delete backendParams.status;
    }
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.LIST, { params: backendParams });
    return { ...data, results: (data.results ?? []).map(mapDisruption) };
  },

  async getActive(): Promise<ServiceDisruption[]> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.ACTIVE);
    const items = Array.isArray(data) ? data : (data?.results ?? []);
    return items.map(mapDisruption);
  },

  async getById(id: string): Promise<ServiceDisruption> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.DETAIL(id));
    return mapDisruption(data);
  },

  async create(payload: CreateDisruptionPayload): Promise<ServiceDisruption> {
    const { data } = await apiClient.post(ENDPOINTS.DISRUPTIONS.CREATE, toBackendPayload(payload));
    return mapDisruption(data);
  },

  async update(id: string, payload: Partial<ServiceDisruption>): Promise<ServiceDisruption> {
    const { data } = await apiClient.patch(ENDPOINTS.DISRUPTIONS.UPDATE(id), toBackendPayload(payload));
    return mapDisruption(data);
  },
};
