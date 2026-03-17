import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { ServiceDisruption, CreateDisruptionPayload } from '@app-types/disruption.types';

export const DisruptionService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<ServiceDisruption>> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.LIST, { params });
    return data;
  },

  async getActive(): Promise<ServiceDisruption[]> {
    const { data } = await apiClient.get(ENDPOINTS.DISRUPTIONS.ACTIVE);
    return data;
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
