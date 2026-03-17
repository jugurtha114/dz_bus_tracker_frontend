import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { Bus, UpdateLocationPayload } from '@app-types/bus.types';

export const BusService = {
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<Bus>> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.LIST, { params });
    return data;
  },

  async getById(id: string): Promise<Bus> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.DETAIL(id));
    return data;
  },

  async getActive(): Promise<Bus[]> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.ACTIVE);
    return data;
  },

  async getMyBuses(): Promise<Bus[]> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.MY_BUSES);
    return data;
  },

  async getPending(): Promise<PaginatedResponse<Bus>> {
    const { data } = await apiClient.get(ENDPOINTS.BUSES.PENDING);
    return data;
  },

  async create(payload: FormData): Promise<Bus> {
    const { data } = await apiClient.post(ENDPOINTS.BUSES.CREATE, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async update(id: string, payload: Partial<Bus>): Promise<Bus> {
    const { data } = await apiClient.patch(ENDPOINTS.BUSES.UPDATE(id), payload);
    return data;
  },

  async approve(id: string): Promise<Bus> {
    const { data } = await apiClient.post(ENDPOINTS.BUSES.APPROVE(id));
    return data;
  },

  async reject(id: string, reason: string): Promise<Bus> {
    const { data } = await apiClient.post(ENDPOINTS.BUSES.REJECT(id), { reason });
    return data;
  },

  async updateLocation(id: string, payload: UpdateLocationPayload): Promise<void> {
    await apiClient.post(ENDPOINTS.BUSES.UPDATE_LOCATION(id), payload);
  },
};
